// Obsidian Prism 多机用量账本导出、按 cascadeId 幂等合并导入与共享目录双向同步引擎（Daemon 侧，零外部依赖）
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { GUID_RE } from './constants.mjs';
import {
  assertNotSymlinkAsync,
  writeFileAtomicAsync,
  isPathWithinRoot,
  canonicalRealpathSync,
} from './fs-atomic.mjs';
import {
  normalizeUsageScopeKey,
  sanitizeUsageRecord,
  hasRealUsageRecord,
} from './telemetry-scope.mjs';
import {
  getUsageDiskCacheScope,
  putUsageDiskCache,
  flushUsageDiskCache,
  flushUsageDiskCacheAsync,
} from './telemetry-cache.mjs';

export const LEDGER_SCHEMA_VERSION = 'obsidian-prism-usage-ledger.v1';
export const LEDGER_MAX_PAYLOAD_BYTES = 4 * 1024 * 1024;
export const LEDGER_MAX_RECORDS = 2400;
export const LEDGER_SYNC_COOLDOWN_MS = 30000;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const DAY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MACHINE_ID_RE = /^[a-z0-9_-]{4,32}$/i;

function toNonNegNum(v) {
  const n = typeof v === 'number' || typeof v === 'string' || typeof v === 'bigint' ? Number(v) : 0;
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function toNonNegInt(v) {
  return Math.floor(toNonNegNum(v));
}

export function getLedgerMachineId(tel, opts = null) {
  const custom = typeof opts?.machineId === 'string' ? opts.machineId.trim().toLowerCase() : '';
  if (custom && MACHINE_ID_RE.test(custom)) return custom;
  if (tel && typeof tel._ledgerMachineId === 'string' && MACHINE_ID_RE.test(tel._ledgerMachineId)) {
    return tel._ledgerMachineId;
  }
  let user = '';
  try { user = os.userInfo().username || ''; } catch {}
  const seed = `${os.hostname() || 'host'}\0${user}\0${os.platform()}\0${os.arch()}`;
  const id = crypto.createHash('sha256').update(seed).digest('hex').slice(0, 12);
  if (tel && typeof tel === 'object') tel._ledgerMachineId = id;
  return id;
}

function safeScopeFilenameSegment(scopeKey) {
  const norm = normalizeUsageScopeKey(scopeKey) || 'local';
  const clean = norm
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 64);
  if (!clean || clean === '.' || clean === '..' || FORBIDDEN_KEYS.has(clean)) return 'local';
  return clean;
}

export function expandSyncDir(rawPath) {
  if (typeof rawPath !== 'string') return '';
  const trimmed = rawPath.trim();
  if (!trimmed || /[\0\r\n]/.test(trimmed) || trimmed.length > 512) return '';
  let expanded = trimmed;
  if (expanded === '~') {
    expanded = os.homedir();
  } else if (expanded.startsWith('~/') || expanded.startsWith('~\\')) {
    expanded = path.join(os.homedir(), expanded.slice(2));
  }
  return path.resolve(expanded);
}

export function computeRecordTotalTokens(rec) {
  if (!rec || typeof rec !== 'object' || !rec.days || typeof rec.days !== 'object' || Array.isArray(rec.days)) {
    return 0;
  }
  let total = 0;
  for (const [dayKey, dayVal] of Object.entries(rec.days)) {
    if (FORBIDDEN_KEYS.has(dayKey) || !dayVal || typeof dayVal !== 'object' || Array.isArray(dayVal)) continue;
    total += toNonNegNum(dayVal.total ?? dayVal.tokens);
  }
  return total;
}

function deriveDayFallbackSec(days) {
  let latestDay = '';
  for (const k of Object.keys(days)) {
    if (DAY_KEY_RE.test(k) && k > latestDay) latestDay = k;
  }
  if (latestDay) {
    const ms = Date.parse(`${latestDay}T12:00:00Z`);
    if (Number.isFinite(ms) && ms > 0) return Math.floor(ms / 1000);
  }
  return Math.floor(Date.now() / 1000);
}

export function sanitizeIncomingRecord(rawId, rawRec) {
  if (!rawRec || typeof rawRec !== 'object' || Array.isArray(rawRec)) return null;
  const cid = String(rawId || rawRec.cascadeId || rawRec.id || '').trim().toLowerCase();
  if (!GUID_RE.test(cid)) return null;
  const rawDays = rawRec.days;
  if (!rawDays || typeof rawDays !== 'object' || Array.isArray(rawDays)) return null;

  const cleanDays = {};
  let validDayCount = 0;
  let totalCallsFromDays = 0;
  for (const [dayKey, dayVal] of Object.entries(rawDays)) {
    if (FORBIDDEN_KEYS.has(dayKey) || !DAY_KEY_RE.test(dayKey)) continue;
    if (!dayVal || typeof dayVal !== 'object' || Array.isArray(dayVal)) continue;
    if (validDayCount >= 730) break;

    const input = toNonNegNum(dayVal.input);
    const output = toNonNegNum(dayVal.output);
    const cacheRead = toNonNegNum(dayVal.cacheRead);
    const cacheWrite = toNonNegNum(dayVal.cacheWrite);
    const total = toNonNegNum(dayVal.total ?? dayVal.tokens) || (input + output + cacheRead + cacheWrite);
    const calls = toNonNegInt(dayVal.calls);
    totalCallsFromDays += calls;

    const hours = new Array(24).fill(0);
    if (Array.isArray(dayVal.hours)) {
      for (let i = 0; i < 24 && i < dayVal.hours.length; i += 1) {
        hours[i] = toNonNegNum(dayVal.hours[i]);
      }
    }

    const cleanModels = {};
    if (dayVal.models && typeof dayVal.models === 'object' && !Array.isArray(dayVal.models)) {
      let modelCount = 0;
      for (const [mName, mVal] of Object.entries(dayVal.models)) {
        if (modelCount >= 64) break;
        const safeModel = String(mName || '').trim().slice(0, 160);
        if (!safeModel || FORBIDDEN_KEYS.has(safeModel)) continue;
        if (!mVal || typeof mVal !== 'object' || Array.isArray(mVal)) continue;
        const mi = toNonNegNum(mVal.input);
        const mo = toNonNegNum(mVal.output);
        const mcr = toNonNegNum(mVal.cacheRead);
        const mcw = toNonNegNum(mVal.cacheWrite);
        const mt = toNonNegNum(mVal.total ?? mVal.tokens) || (mi + mo + mcr + mcw);
        const mc = toNonNegInt(mVal.calls);
        cleanModels[safeModel] = { input: mi, output: mo, cacheRead: mcr, cacheWrite: mcw, total: mt, calls: mc };
        modelCount += 1;
      }
    }

    cleanDays[dayKey] = {
      calls,
      input,
      output,
      cacheRead,
      cacheWrite,
      total,
      hours,
      models: cleanModels,
    };
    validDayCount += 1;
  }

  if (validDayCount === 0) return null;

  const rawParentId = String(rawRec.parentId || '').trim().toLowerCase();
  const parentId = GUID_RE.test(rawParentId) && rawParentId !== cid ? rawParentId : '';
  const calls = Math.max(toNonNegInt(rawRec.calls), totalCallsFromDays);
  const stepCount = toNonNegInt(rawRec.stepCount);
  const gmCount = toNonNegInt(rawRec.gmCount);
  const lastModifiedSec = toNonNegInt(rawRec.lastModifiedSec);
  const workspace = typeof rawRec.workspace === 'string' ? rawRec.workspace.replace(/[\0\r\n]/g, '').trim().slice(0, 120) : '';
  const title = typeof rawRec.title === 'string' ? rawRec.title.replace(/[\0\r\n]/g, '').trim().slice(0, 140) : '';

  const base = {
    cascadeId: cid,
    stepCount,
    lastModifiedSec,
    gmCount,
    subagent: Boolean(parentId || rawRec.subagent === true),
    parentId,
    workspace,
    ...(title ? { title } : {}),
    calls,
    days: cleanDays,
    ...(rawRec.imported === true ? { imported: true } : {}),
  };

  return sanitizeUsageRecord(cid, base);
}

export function shouldReplaceRecord(existingRec, incomingRec) {
  if (!incomingRec || typeof incomingRec !== 'object') return false;
  if (!existingRec || typeof existingRec !== 'object') return true;
  const existReal = hasRealUsageRecord(existingRec);
  const incReal = hasRealUsageRecord(incomingRec);
  if (incReal && !existReal) return true;
  if (!incReal && existReal) return false;

  const existTok = computeRecordTotalTokens(existingRec);
  const incTok = computeRecordTotalTokens(incomingRec);
  if (incTok !== existTok) return incTok > existTok;

  const existCalls = toNonNegInt(existingRec.calls);
  const incCalls = toNonNegInt(incomingRec.calls);
  if (incCalls !== existCalls) return incCalls > existCalls;

  const existMod = toNonNegInt(existingRec.lastModifiedSec);
  const incMod = toNonNegInt(incomingRec.lastModifiedSec);
  return incMod > existMod;
}

export function exportUsageLedger(tel, scopeKey = 'local', opts = {}) {
  const safeScope = normalizeUsageScopeKey(scopeKey) || 'local';
  const bucket = getUsageDiskCacheScope(tel, safeScope, false);
  const records = [];
  for (const [key, entry] of bucket.entries()) {
    if (records.length >= LEDGER_MAX_RECORDS) break;
    if (!entry || !entry.record?.days) continue;
    const clean = sanitizeIncomingRecord(entry.record.cascadeId || key, {
      ...entry.record,
      stepCount: Math.max(toNonNegInt(entry.stepCount), toNonNegInt(entry.record.stepCount)),
      lastModifiedSec: Math.max(toNonNegInt(entry.lastModifiedSec), toNonNegInt(entry.record.lastModifiedSec)),
    });
    if (!clean) continue;
    if (!hasRealUsageRecord(clean) && clean.stepCount <= 0) continue;
    records.push(clean);
  }
  records.sort((a, b) => (b.lastModifiedSec || 0) - (a.lastModifiedSec || 0) || a.cascadeId.localeCompare(b.cascadeId));
  return {
    ok: true,
    schema: LEDGER_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    machineId: getLedgerMachineId(tel, opts),
    scopeKey: safeScope,
    recordCount: records.length,
    records,
  };
}

function extractIncomingEntries(rawPayload) {
  let obj = rawPayload;
  if (typeof obj === 'string') {
    if (Buffer.byteLength(obj, 'utf8') > LEDGER_MAX_PAYLOAD_BYTES) {
      return { ok: false, error: 'payload_too_large', entries: [] };
    }
    try {
      obj = JSON.parse(obj);
    } catch {
      return { ok: false, error: 'invalid_json', entries: [] };
    }
  }
  if (!obj || typeof obj !== 'object') {
    return { ok: false, error: 'invalid_payload', entries: [] };
  }

  let source = obj;
  let declaredScope = '';
  if (!Array.isArray(obj) && Object.prototype.hasOwnProperty.call(obj, 'records')) {
    source = obj.records;
    if (typeof obj.scopeKey === 'string') declaredScope = obj.scopeKey;
  }

  const entries = [];
  if (Array.isArray(source)) {
    for (let i = 0; i < source.length && entries.length < LEDGER_MAX_RECORDS; i += 1) {
      const rec = source[i];
      if (!rec || typeof rec !== 'object' || Array.isArray(rec)) {
        entries.push(['', null]);
        continue;
      }
      entries.push([String(rec.cascadeId || rec.id || '').trim(), rec]);
    }
  } else if (source && typeof source === 'object') {
    for (const [k, v] of Object.entries(source)) {
      if (entries.length >= LEDGER_MAX_RECORDS) break;
      if (FORBIDDEN_KEYS.has(k)) {
        entries.push(['', null]);
        continue;
      }
      entries.push([k, v]);
    }
  } else {
    return { ok: false, error: 'invalid_records', entries: [] };
  }

  return { ok: true, declaredScope, entries };
}

export async function importUsageLedger(tel, payload, scopeKey = 'local', opts = {}) {
  const extracted = extractIncomingEntries(payload);
  if (!extracted.ok) {
    return { ok: false, error: extracted.error, importedCount: 0, updatedCount: 0, skippedCount: 0, totalRecords: 0 };
  }
  const safeScope = normalizeUsageScopeKey(scopeKey || extracted.declaredScope) || 'local';
  const bucket = getUsageDiskCacheScope(tel, safeScope, true);
  const markImported = opts?.markImported !== false;

  let importedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  for (const [rawId, rawRec] of extracted.entries) {
    const clean = sanitizeIncomingRecord(rawId, rawRec);
    if (!clean) {
      skippedCount += 1;
      continue;
    }
    const cid = clean.cascadeId;
    const isReal = hasRealUsageRecord(clean);
    if (!isReal && clean.stepCount <= 0) {
      skippedCount += 1;
      continue;
    }
    const effectiveMod = clean.lastModifiedSec > 0 ? clean.lastModifiedSec : deriveDayFallbackSec(clean.days);
    const candidate = {
      ...clean,
      lastModifiedSec: effectiveMod,
      ...(markImported ? { imported: true } : {}),
    };

    const existing = bucket.get(cid);
    if (!existing) {
      putUsageDiskCache(tel, cid, candidate.stepCount, effectiveMod, candidate, safeScope);
      importedCount += 1;
      continue;
    }

    if (shouldReplaceRecord(existing.record, candidate)) {
      const merged = {
        ...candidate,
        workspace: candidate.workspace || existing.record?.workspace || '',
        parentId: candidate.parentId || existing.record?.parentId || '',
        ...(!candidate.title && existing.record?.title ? { title: existing.record.title } : {}),
        subagent: Boolean(candidate.subagent || existing.record?.subagent),
        stepCount: Math.max(candidate.stepCount, toNonNegInt(existing.stepCount)),
        lastModifiedSec: Math.max(effectiveMod, toNonNegInt(existing.lastModifiedSec)),
        ...(markImported || existing.record?.imported ? { imported: true } : {}),
      };
      putUsageDiskCache(tel, cid, merged.stepCount, merged.lastModifiedSec, merged, safeScope);
      updatedCount += 1;
    } else {
      skippedCount += 1;
    }
  }

  if ((importedCount > 0 || updatedCount > 0) && !opts?.deferFlush) {
    if (opts?.syncFlush) flushUsageDiskCache(tel);
    else await flushUsageDiskCacheAsync(tel);
  }

  return {
    ok: true,
    scopeKey: safeScope,
    importedCount,
    updatedCount,
    skippedCount,
    totalRecords: bucket.size,
  };
}

export const mergeLedgerRecords = importUsageLedger;

function computeLedgerContentDigest(ledger) {
  const payload = JSON.stringify({
    schema: ledger.schema,
    machineId: ledger.machineId,
    scopeKey: ledger.scopeKey,
    records: ledger.records,
  });
  return crypto.createHash('sha256').update(payload).digest('hex');
}

async function resolveSafeSyncDir(rawDir, createIfMissing = true) {
  const expanded = expandSyncDir(rawDir);
  if (!expanded) return { ok: false, error: 'invalid_sync_dir', realDir: '' };
  let st = null;
  try {
    st = await assertNotSymlinkAsync(expanded, 'usage sync directory');
  } catch {
    return { ok: false, error: 'symlink_not_allowed', realDir: '' };
  }
  if (!st) {
    if (!createIfMissing) return { ok: false, error: 'sync_dir_missing', realDir: '' };
    const parentDir = path.dirname(expanded);
    try {
      const pSt = await assertNotSymlinkAsync(parentDir, 'usage sync parent directory');
      if (!pSt || !pSt.isDirectory()) return { ok: false, error: 'sync_dir_parent_missing', realDir: '' };
      await fs.promises.mkdir(expanded, { mode: 0o700 });
      st = await assertNotSymlinkAsync(expanded, 'usage sync directory');
    } catch {
      return { ok: false, error: 'sync_dir_create_failed', realDir: '' };
    }
  }
  if (!st || !st.isDirectory()) return { ok: false, error: 'sync_dir_not_directory', realDir: '' };
  try {
    const realDir = canonicalRealpathSync(expanded);
    return { ok: true, realDir };
  } catch {
    return { ok: false, error: 'sync_dir_unresolvable', realDir: '' };
  }
}

export async function syncUsageLedgerDir(tel, scopeKey = 'local', opts = {}) {
  const safeScope = normalizeUsageScopeKey(scopeKey) || 'local';
  const rawSyncDir =
    typeof opts?.syncDir === 'string'
      ? opts.syncDir
      : String(tel?._getCdp?.()?.readConfig?.()?.usageSyncDir || '');
  if (!rawSyncDir.trim()) {
    return {
      ok: true,
      skipped: true,
      reason: 'not_configured',
      scopeKey: safeScope,
      wroteOwn: false,
      filesScanned: 0,
      peerFilesMerged: 0,
      importedCount: 0,
      updatedCount: 0,
      skippedCount: 0,
      totalRecords: getUsageDiskCacheScope(tel, safeScope, false).size,
    };
  }

  const now = Date.now();
  const force = opts?.force === true;
  if (!(tel._ledgerSyncLastAt instanceof Map)) tel._ledgerSyncLastAt = new Map();
  const lastAt = tel._ledgerSyncLastAt.get(safeScope) || 0;
  if (!force && lastAt > 0 && now - lastAt < LEDGER_SYNC_COOLDOWN_MS) {
    return {
      ok: true,
      skipped: true,
      reason: 'cooldown',
      scopeKey: safeScope,
      wroteOwn: false,
      filesScanned: 0,
      peerFilesMerged: 0,
      importedCount: 0,
      updatedCount: 0,
      skippedCount: 0,
      totalRecords: getUsageDiskCacheScope(tel, safeScope, false).size,
    };
  }

  const dirRes = await resolveSafeSyncDir(rawSyncDir, opts?.createIfMissing !== false);
  if (!dirRes.ok) {
    return {
      ok: false,
      error: dirRes.error,
      scopeKey: safeScope,
      wroteOwn: false,
      filesScanned: 0,
      peerFilesMerged: 0,
      importedCount: 0,
      updatedCount: 0,
      skippedCount: 0,
      totalRecords: getUsageDiskCacheScope(tel, safeScope, false).size,
    };
  }

  tel._ledgerSyncLastAt.set(safeScope, now);
  const realDir = dirRes.realDir;
  const machineId = getLedgerMachineId(tel, opts);
  const safeScopeSeg = safeScopeFilenameSegment(safeScope);
  const ownFilename = `ledger-${machineId}-${safeScopeSeg}.json`;
  const ownPath = path.join(realDir, ownFilename);

  if (!(tel._ledgerSyncLastExportDigest instanceof Map)) tel._ledgerSyncLastExportDigest = new Map();
  if (!(tel._ledgerSyncPeerStats instanceof Map)) tel._ledgerSyncPeerStats = new Map();

  // 1) Scan peer ledger-*.json files first so our own export reflects merged state or stays clean
  let filesScanned = 0;
  let peerFilesMerged = 0;
  let importedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  let dirEntries = [];
  try {
    dirEntries = await fs.promises.readdir(realDir, { withFileTypes: true });
  } catch {
    return {
      ok: false,
      error: 'sync_dir_read_failed',
      scopeKey: safeScope,
      wroteOwn: false,
      filesScanned: 0,
      peerFilesMerged: 0,
      importedCount: 0,
      updatedCount: 0,
      skippedCount: 0,
      totalRecords: getUsageDiskCacheScope(tel, safeScope, false).size,
    };
  }

  for (const ent of dirEntries) {
    if (!ent || ent.name.startsWith('.') || ent.name === ownFilename) continue;
    if (!ent.name.startsWith('ledger-') || !ent.name.endsWith('.json')) continue;
    if (ent.isSymbolicLink() || !ent.isFile()) continue;

    const peerPath = path.join(realDir, ent.name);
    let lst = null;
    try {
      lst = await assertNotSymlinkAsync(peerPath, 'peer ledger file');
    } catch {
      continue;
    }
    if (!lst || !lst.isFile() || lst.size <= 0 || lst.size > LEDGER_MAX_PAYLOAD_BYTES) continue;

    let realPeer = '';
    try {
      realPeer = canonicalRealpathSync(peerPath);
    } catch {
      continue;
    }
    if (!isPathWithinRoot(realDir, realPeer, false)) continue;

    filesScanned += 1;
    const statSig = `${Math.floor(lst.mtimeMs)}:${lst.size}`;
    if (!force && tel._ledgerSyncPeerStats.get(realPeer) === statSig) {
      continue;
    }

    let rawText = '';
    try {
      rawText = await fs.promises.readFile(realPeer, 'utf8');
    } catch {
      continue;
    }
    if (Buffer.byteLength(rawText, 'utf8') > LEDGER_MAX_PAYLOAD_BYTES) continue;

    let parsed = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      continue;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) continue;
    const peerScope = normalizeUsageScopeKey(parsed.scopeKey || '');
    if (peerScope && peerScope !== safeScope) continue;

    const mergeRes = await importUsageLedger(tel, parsed, safeScope, {
      deferFlush: true,
      markImported: true,
    });
    tel._ledgerSyncPeerStats.set(realPeer, statSig);
    if (mergeRes.ok) {
      if (mergeRes.importedCount > 0 || mergeRes.updatedCount > 0) peerFilesMerged += 1;
      importedCount += mergeRes.importedCount;
      updatedCount += mergeRes.updatedCount;
      skippedCount += mergeRes.skippedCount;
    }
  }

  if (importedCount > 0 || updatedCount > 0) {
    if (opts?.syncFlush) flushUsageDiskCache(tel);
    else await flushUsageDiskCacheAsync(tel);
  }

  // 2) Atomically export this machine's ledger only when content changed
  let wroteOwn = false;
  const ownLedger = exportUsageLedger(tel, safeScope, opts);
  const digest = computeLedgerContentDigest(ownLedger);
  let prevDigest = tel._ledgerSyncLastExportDigest.get(ownPath) || '';
  if (!prevDigest) {
    try {
      const existingSt = await assertNotSymlinkAsync(ownPath, 'own ledger file');
      if (existingSt && existingSt.isFile() && existingSt.size <= LEDGER_MAX_PAYLOAD_BYTES) {
        const existingParsed = JSON.parse(await fs.promises.readFile(ownPath, 'utf8'));
        if (existingParsed && typeof existingParsed === 'object') {
          prevDigest = computeLedgerContentDigest(existingParsed);
          tel._ledgerSyncLastExportDigest.set(ownPath, prevDigest);
        }
      }
    } catch {}
  }

  if (ownLedger.recordCount > 0 && digest !== prevDigest) {
    try {
      await writeFileAtomicAsync(ownPath, JSON.stringify(ownLedger), { mode: 0o600 });
      tel._ledgerSyncLastExportDigest.set(ownPath, digest);
      wroteOwn = true;
    } catch {
      return {
        ok: false,
        error: 'own_ledger_write_failed',
        scopeKey: safeScope,
        wroteOwn: false,
        filesScanned,
        peerFilesMerged,
        importedCount,
        updatedCount,
        skippedCount,
        totalRecords: getUsageDiskCacheScope(tel, safeScope, false).size,
      };
    }
  }

  return {
    ok: true,
    scopeKey: safeScope,
    syncDir: realDir,
    ownFile: ownFilename,
    wroteOwn,
    filesScanned,
    peerFilesMerged,
    importedCount,
    updatedCount,
    skippedCount,
    totalRecords: getUsageDiskCacheScope(tel, safeScope, false).size,
  };
}
