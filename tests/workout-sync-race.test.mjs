import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
function section(start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  assert.ok(a >= 0 && b > a);
  return source.slice(a, b);
}
const functions = [
  section('function sv(){', 'function th(){'),
  section('function restoreOpen(', 'function isMissing('),
  section('function scheduleWorkout(', 'async function pushWorkoutSnap('),
  section('async function readCloud(', 'async function enterApp('),
].join('\n');

function deferred() {
  let resolve;
  const promise = new Promise(r => { resolve = r; });
  return { promise, resolve };
}

function createApp() {
  const calls = { fetch: 0, apply: 0, renders: 0, writes: [], queue: [] };
  const remote = {
    profile: {}, goal: null, settings: null, sessions: [], exercises: [], food: [],
    measures: [], daily: [], dailyMissing: false, settingsMissing: false,
  };
  const ctx = {
    S: { uid: 'user-1', d: 0, q: {}, c: {}, w: {} }, D: [{ n: 'Push', e: [] }, { n: 'Core', e: [] }],
    stateRevision: 0, sbUser: { id: 'user-1' }, pendingWorkouts: new Map(), workoutTimer: 0,
    window: { sb: {} }, openSession: null, localStorage: { setItem() {} },
    ensureUser: async () => {}, fetchRemote: async () => { calls.fetch++; return remote; },
    ensureProfile: async () => ({}), applyProfile: () => {}, applyGoal: () => {}, applySettings: () => {},
    applySessions: () => { calls.apply++; ctx.S.c = {}; ctx.S.w = {}; },
    applyFood: () => {}, applyMeasures: () => {}, applyDaily: () => {},
    loadLibraries: async () => {}, copyQ: x => x, copyP: x => x, validQ: () => true,
    $: () => ({ hidden: false }), buildPlan: () => {}, draw: () => { calls.renders++; },
    nd: () => {}, renderShell: () => {}, clearTimeout: () => {}, setTimeout: () => 1,
    cloud: job => calls.queue.push(job),
    captureWorkout: done => ({
      user_id: ctx.sbUser.id, day: '2027-01-01', workout_type: ctx.D[ctx.S.d].n,
      rows: [{ sets: [{ done: !!ctx.S.c['0-0']?.[0], kg: Number(ctx.S.w.Bench?.[0] || 0) }] }], completed: done,
    }),
    pushWorkoutSnap: async snap => { calls.writes.push(snap); },
  };
  vm.createContext(ctx);
  vm.runInContext(functions, ctx);
  return { ctx, calls, remote };
}

function edit(ctx, weight) {
  ctx.S.c['0-0'] = [true];
  ctx.S.w.Bench = [String(weight)];
  ctx.sv();
  ctx.scheduleWorkout(false);
}

test('a stale API response cannot replace newly completed sets or weights', async () => {
  const { ctx, calls, remote } = createApp();
  const requested = deferred(), response = deferred();
  ctx.fetchRemote = async () => { calls.fetch++; requested.resolve(); return response.promise; };
  const refresh = ctx.refreshFromCloud();
  await requested.promise;
  edit(ctx, 50);
  response.resolve(remote);
  await refresh;
  assert.equal(calls.apply, 0);
  assert.equal(calls.renders, 0);
  assert.equal(ctx.S.c['0-0'][0], true);
  assert.equal(ctx.S.w.Bench[0], '50');
});

test('a local edit during the exercise-library fetch cancels refresh before data fetch', async () => {
  const { ctx, calls } = createApp();
  const response = deferred();
  ctx.loadLibraries = () => response.promise;
  const refresh = ctx.refreshFromCloud();
  edit(ctx, 42);
  response.resolve();
  await refresh;
  assert.equal(calls.fetch, 0);
  assert.equal(ctx.S.w.Bench[0], '42');
});

test('refresh skips pending and queued writes, then reads after acknowledgement', async () => {
  const { ctx, calls } = createApp();
  edit(ctx, 60);
  await ctx.refreshFromCloud();
  assert.equal(calls.fetch, 0);
  assert.equal(calls.queue.length, 1);
  await ctx.refreshFromCloud();
  assert.equal(calls.fetch, 0);
  assert.equal(calls.queue.length, 1);
  await calls.queue.shift()();
  assert.equal(ctx.pendingWorkouts.size, 0);
  assert.equal(calls.writes[0].rows[0].sets[0].kg, 60);
  await ctx.refreshFromCloud();
  assert.equal(calls.fetch, 1);
  assert.equal(calls.apply, 1);
});

test('per-day debounce keeps the latest values independently across workouts', async () => {
  const { ctx, calls } = createApp();
  edit(ctx, 20);
  edit(ctx, 25);
  ctx.S.d = 1;
  edit(ctx, 30);
  ctx.flushWorkoutSaves();
  assert.equal(calls.queue.length, 2);
  for (const job of calls.queue) await job();
  assert.deepEqual(calls.writes.map(s => [s.workout_type, s.rows[0].sets[0].kg]), [['Push', 25], ['Core', 30]]);
  assert.equal(ctx.pendingWorkouts.size, 0);
});

test('a failed workout save is retained and retried without clearing local progress', async () => {
  const { ctx, calls } = createApp();
  edit(ctx, 65);
  ctx.flushWorkoutSaves();
  ctx.pushWorkoutSnap = async () => { throw new Error('offline'); };
  await assert.rejects(calls.queue.shift()(), /offline/);
  assert.equal(ctx.pendingWorkouts.size, 1);
  await ctx.refreshFromCloud();
  assert.equal(calls.fetch, 0);
  assert.equal(calls.queue.length, 1);
  assert.equal(ctx.S.w.Bench[0], '65');
  ctx.pushWorkoutSnap = async snap => calls.writes.push(snap);
  await calls.queue.shift()();
  assert.equal(ctx.pendingWorkouts.size, 0);
});

test('a newer local edit made during an in-flight save is never discarded', async () => {
  const { ctx, calls } = createApp();
  edit(ctx, 50);
  ctx.flushWorkoutSaves();
  const response = deferred();
  ctx.pushWorkoutSnap = async snap => { calls.writes.push(snap); await response.promise; };
  const writing = calls.queue.shift()();
  edit(ctx, 55);
  ctx.flushWorkoutSaves();
  response.resolve();
  await writing;
  assert.equal(ctx.pendingWorkouts.size, 1);
  await calls.queue.shift()();
  assert.equal(calls.writes[1].rows[0].sets[0].kg, 55);
  assert.equal(ctx.pendingWorkouts.size, 0);
});

test('queued workouts cannot be written under a different signed-in account', async () => {
  const { ctx, calls } = createApp();
  edit(ctx, 40);
  ctx.flushWorkoutSaves();
  ctx.sbUser = { id: 'user-2' };
  await calls.queue.shift()();
  assert.equal(calls.writes.length, 0);
  assert.equal(ctx.hasPendingWorkoutSaves(), false);
  ctx.sbUser = { id: 'user-1' };
  ctx.flushWorkoutSaves();
  await calls.queue.shift()();
  assert.equal(calls.writes[0].user_id, 'user-1');
});
