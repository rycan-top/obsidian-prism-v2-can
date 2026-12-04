import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { TelemetrySubsystem } from '../src/daemon/telemetry-subsystem.mjs';
import {
  LEDGER_SCHEMA_VERSION,
  exportUsageLedger,
  importUsageLedger,
  syncUsageLedgerDir,
} from '../src/daemon/telemetry-ledger-sync.mjs';

function makeTempDir(prefix) {
  return fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), prefix)));
}

function makeRecord(cascadeId, { total = 1000, calls = 2, stepCount = 6, lastModifiedSec = 1796000000, day = '2026-12-01', workspace = 'obsidian-prism', model = 'Gemini 4 Neon' } = {}) {
  const input = Math.round(total * 0.6);
  const output = total - input;
  const hours = new Array(24).fill(0);
  hours[10] = calls;
  return {
    cascadeId,
    stepCount,
    lastModifiedSec,
    gmCount: calls,
    subagent: false,
    parentId: '',
    workspace,
    calls,
    days: {
      [day]: {
        calls,
        input,
        output,
        cacheRead: 0,
        cacheWrite: 0,
        total,
        hours,
        models: {
          [model]: { input, output, cacheRead: 0, cacheWrite: 0, total, calls },
        },
      },
    },
  };
}

test('telemetry-ledger-sync 1: export & idempotent cascadeId deduplication on import', async () => {
  const tmp = makeTempDir('prism-ledger-exp-');
  try {
    const id1 = '11111111-1111-4111-8111-111111111111';
    const id2 = '22222222-2222-4222-8222-222222222222';
    const telA = new TelemetrySubsystem({ usageCachePath: path.join(tmp, 'cache-a.json') });
    const telB = new TelemetrySubsystem({ usageCachePath: path.join(tmp, 'cache-b.json') });

    telA.putUsageDiskCache(id1, 6, 1796000100, makeRecord(id1, { total: 5000, lastModifiedSec: 1796000100 }), 'local');
    telA.putUsageDiskCache(id2, 8, 1796000200, makeRecord(id2, { total: 9000, lastModifiedSec: 1796000200 }), 'local');

    const exported = exportUsageLedger(telA, 'local', { machineId: 'macbook-a' });
    assert.equal(exported.ok, true);
    assert.equal(exported.schema, LEDGER_SCHEMA_VERSION);
    assert.equal(exported.machineId, 'macbook-a');
    assert.equal(exported.recordCount, 2);

    const imp1 = await importUsageLedger(telB, exported, 'local', { syncFlush: true });
    assert.equal(imp1.ok, true);
    assert.equal(imp1.importedCount, 2);
    assert.equal(imp1.updatedCount, 0);
    assert.equal(imp1.skippedCount, 0);
    assert.equal(imp1.totalRecords, 2);

    // Re-importing the exact same ledger must be 100% idempotent
    const imp2 = await importUsageLedger(telB, exported, 'local', { syncFlush: true });
    assert.equal(imp2.ok, true);
    assert.equal(imp2.importedCount, 0);
    assert.equal(imp2.updatedCount, 0);
    assert.equal(imp2.skippedCount, 2);
    assert.equal(imp2.totalRecords, 2);

    await telA.disposeAll();
    await telB.disposeAll();
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('telemetry-ledger-sync 2: conflict resolution prefers real usage over stub and higher tokens / newer timestamp', async () => {
  const tmp = makeTempDir('prism-ledger-conflict-');
  try {
    const idStub = '33333333-3333-4333-8333-333333333333';
    const idRich = '44444444-4444-4444-8444-444444444444';
    const tel = new TelemetrySubsystem({ usageCachePath: path.join(tmp, 'cache.json') });

    // Local has a 0-token stub for idStub and a 10,000-token record for idRich
    const stubRec = makeRecord(idStub, { total: 0, calls: 0, stepCount: 4, lastModifiedSec: 1796000050 });
    tel.putUsageDiskCache(idStub, 4, 1796000050, stubRec, 'local');
    tel.putUsageDiskCache(idRich, 12, 1796000200, makeRecord(idRich, { total: 10000, calls: 5, stepCount: 12, lastModifiedSec: 1796000200 }), 'local');

    // Incoming has real usage for idStub (should replace stub) and smaller tokens for idRich (should be skipped)
    const res1 = await importUsageLedger(tel, {
      schema: LEDGER_SCHEMA_VERSION,
      scopeKey: 'local',
      records: [
        makeRecord(idStub, { total: 3200, calls: 2, stepCount: 6, lastModifiedSec: 1796000100 }),
        makeRecord(idRich, { total: 4000, calls: 2, stepCount: 8, lastModifiedSec: 1796000300 }),
      ],
    }, 'local', { syncFlush: true });
    assert.equal(res1.ok, true);
    assert.equal(res1.updatedCount, 1);
    assert.equal(res1.skippedCount, 1);

    const scope = tel.getUsageDiskCacheScope('local', false);
    assert.equal(scope.get(idStub).record.days['2026-12-01'].total, 3200);
    assert.equal(scope.get(idRich).record.days['2026-12-01'].total, 10000);

    // Incoming with strictly higher tokens for idRich should win and update
    const res2 = await importUsageLedger(tel, {
      schema: LEDGER_SCHEMA_VERSION,
      scopeKey: 'local',
      records: [
        makeRecord(idRich, { total: 15000, calls: 7, stepCount: 16, lastModifiedSec: 1796000400 }),
      ],
    }, 'local', { syncFlush: true });
    assert.equal(res2.ok, true);
    assert.equal(res2.updatedCount, 1);
    assert.equal(scope.get(idRich).record.days['2026-12-01'].total, 15000);

    await tel.disposeAll();
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('telemetry-ledger-sync 3: rejects malformed JSON, prototype pollution keys, and invalid GUIDs', async () => {
  const tmp = makeTempDir('prism-ledger-sec-');
  try {
    const tel = new TelemetrySubsystem({ usageCachePath: path.join(tmp, 'cache.json') });
    const badJson = await importUsageLedger(tel, '{not-valid-json', 'local');
    assert.equal(badJson.ok, false);
    assert.equal(badJson.error, 'invalid_json');

    const validId = '55555555-5555-4555-8555-555555555555';
    const rawMapPayload = JSON.stringify({
      records: {
        __proto__: makeRecord(validId, { total: 9999 }),
        constructor: makeRecord(validId, { total: 9999 }),
        'not-a-guid': makeRecord('not-a-guid', { total: 9999 }),
        [validId]: makeRecord(validId, { total: 1200 }),
      },
    });
    const res = await importUsageLedger(tel, rawMapPayload, 'local', { syncFlush: true });
    assert.equal(res.ok, true);
    assert.equal(res.importedCount, 1);
    assert.ok(res.skippedCount >= 2);
    assert.equal(({}).polluted, undefined);

    await tel.disposeAll();
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('telemetry-ledger-sync 4: bidirectional shared directory sync merges across two machines without redundant writes', async () => {
  const tmp = makeTempDir('prism-ledger-dir-');
  try {
    const syncDir = path.join(tmp, 'icloud-sync');
    const idA = '66666666-6666-4666-8666-666666666666';
    const idB = '77777777-7777-4777-8777-777777777777';

    const telA = new TelemetrySubsystem({ usageCachePath: path.join(tmp, 'cache-a.json') });
    const telB = new TelemetrySubsystem({ usageCachePath: path.join(tmp, 'cache-b.json') });

    telA.putUsageDiskCache(idA, 10, 1796001000, makeRecord(idA, { total: 7000, lastModifiedSec: 1796001000 }), 'local');
    telB.putUsageDiskCache(idB, 14, 1796002000, makeRecord(idB, { total: 11000, lastModifiedSec: 1796002000 }), 'local');

    // Machine A exports to syncDir
    const sA1 = await syncUsageLedgerDir(telA, 'local', { syncDir, machineId: 'machine-a', force: true, syncFlush: true });
    assert.equal(sA1.ok, true);
    assert.equal(sA1.wroteOwn, true);
    assert.equal(sA1.importedCount, 0);

    // Machine B syncs: imports idA from Machine A and writes its own ledger
    const sB1 = await syncUsageLedgerDir(telB, 'local', { syncDir, machineId: 'machine-b', force: true, syncFlush: true });
    assert.equal(sB1.ok, true);
    assert.equal(sB1.importedCount, 1);
    assert.equal(sB1.wroteOwn, true);
    assert.equal(sB1.totalRecords, 2);

    // Machine A syncs again: imports idB from Machine B
    const sA2 = await syncUsageLedgerDir(telA, 'local', { syncDir, machineId: 'machine-a', force: true, syncFlush: true });
    assert.equal(sA2.ok, true);
    assert.equal(sA2.importedCount, 1);
    assert.equal(sA2.totalRecords, 2);

    // Immediate non-forced sync hits 30s cooldown
    const sA3 = await syncUsageLedgerDir(telA, 'local', { syncDir, machineId: 'machine-a', force: false });
    assert.equal(sA3.ok, true);
    assert.equal(sA3.skipped, true);
    assert.equal(sA3.reason, 'cooldown');

    // Forced sync with unchanged content skips redundant own-file write
    const sA4 = await syncUsageLedgerDir(telA, 'local', { syncDir, machineId: 'machine-a', force: true, syncFlush: true });
    assert.equal(sA4.ok, true);
    assert.equal(sA4.wroteOwn, false);
    assert.equal(sA4.importedCount, 0);

    await telA.disposeAll();
    await telB.disposeAll();
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
