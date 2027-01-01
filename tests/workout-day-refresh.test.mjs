import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const functions = [
  source.slice(source.indexOf('function restoreOpen('), source.indexOf('function isMissing(')),
  source.slice(source.indexOf('async function refreshFromCloud('), source.indexOf('async function enterApp(')),
].join('\n');

const day = (name, exercise) => ({ n: name, e: [[exercise]] });
const push = day('Push', 'Bench Press');
const pull = day('Pull', 'Row');
const core = day('Core', 'Plank');
const session = {
  latest: 'Core',
  map: { Core: [{ exercise_name: 'Plank', sets: [{ done: true }] }] },
};

function createApp({ order = [push, pull, core], onPull } = {}) {
  const ctx = {
    S: { d: 0, c: {}, q: {} },
    sbUser: { id: 'user-1' },
    stateRevision: 0,
    hasPendingWorkoutSaves: () => false,
    flushWorkoutSaves: () => {},
    D: [push, pull, core],
    openSession: session,
    asSets: value => value,
    $: () => ({ hidden: false }),
    validQ: () => true,
    copyQ: value => value,
    loadLibraries: async () => {},
    readCloud: async () => { if (onPull) await onPull(ctx); return {}; },
    applyCloud: () => {},
    buildPlan: () => { ctx.D = order; },
    sv: () => { ctx.savedDay = ctx.S.d; },
    draw: () => { ctx.renderedDay = ctx.D[ctx.S.d].n; },
    nd: () => {},
    renderShell: () => {},
  };
  vm.createContext(ctx);
  vm.runInContext(functions, ctx);
  return ctx;
}

test('background refresh restores cloud sets but retains the selected Push day', async () => {
  const app = createApp();
  await app.refreshFromCloud();
  assert.equal(app.renderedDay, 'Push');
  assert.equal(app.savedDay, 0);
  assert.equal(app.S.c['2-0'][0], true);
});
test('a selection change while cloud refresh is pending wins', async () => {
  const app = createApp({ onPull: ctx => { ctx.S.d = 1; } });
  await app.refreshFromCloud();
  assert.equal(app.renderedDay, 'Pull');
  assert.equal(app.savedDay, 1);
});
test('preserves the day by name if the plan order changes', async () => {
  const app = createApp({ order: [core, pull, push] });
  await app.refreshFromCloud();
  assert.equal(app.renderedDay, 'Push');
  assert.equal(app.savedDay, 2);
  assert.equal(app.S.c['0-0'][0], true);
});
test('restores the latest available workout if the selected day disappeared', async () => {
  const app = createApp({ order: [pull, core] });
  await app.refreshFromCloud();
  assert.equal(app.renderedDay, 'Core');
});
test('initial workout restore still resumes the last logged day', () => {
  const app = createApp();
  app.restoreOpen();
  assert.equal(app.S.d, 2);
  assert.equal(app.S.c['2-0'][0], true);
});
