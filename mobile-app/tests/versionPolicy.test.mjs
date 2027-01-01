import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { belowMinimum, requiredUpdate, checkVersion } from '../services/versionPolicy.ts';

const policy = { android: { enabled: true, minimumBuild: '10', latestVersion: '1.0.3' } };
test('native build comparisons', () => {
  assert.equal(belowMinimum('ios', '1.9.3', '1.10'), true);
  assert.equal(belowMinimum('ios', '2', '2.0.0'), false);
  assert.equal(belowMinimum('android', '9', '10'), true);
  for (const version of ['10','11',null,'2.1','-1','2e0','']) {
    assert.equal(requiredUpdate(policy, 'android', version), null);
  }
});
test('only explicit, valid rules can require the pinned store', () => {
  const shipped = JSON.parse(readFileSync(new URL('../../files/app-version.json', import.meta.url)));
  assert.equal(requiredUpdate(shipped, 'android', '1'), null);
  for (const rule of [null, {}, {enabled:'true', minimumBuild:'10'}, {enabled:true, minimumBuild:'99999999999'},
    {...policy.android, latestVersion:'bad'}, {...policy.android, enabled:false}]) {
    assert.equal(requiredUpdate({android:rule}, 'android', '8'), null);
  }
  assert.equal(requiredUpdate(policy, 'ios', '8'), null);
  assert.equal(requiredUpdate({android:{...policy.android,url:'https://example.com'}}, 'android','8').url,
    'https://play.google.com/store/apps/details?id=com.gofitgym');
});
test('offline, timeouts, redirects and broken responses fail open', async t => {
  for (const response of [new Response('invalid'), new Response('{}',{status:503}),
    {ok:true,url:'https://example.com',json:async()=>policy}]) {
    t.mock.method(globalThis,'fetch',async()=>response);
    assert.equal(await checkVersion('android','8'),null);
    t.mock.restoreAll();
  }
  t.mock.method(globalThis,'fetch',async()=>{throw Error('offline')});
  assert.equal(await checkVersion('android','8'),null);
  t.mock.restoreAll();
  t.mock.method(globalThis,'fetch',(_, {signal})=>new Promise((_,reject)=>signal.addEventListener('abort',reject)));
  assert.equal(await checkVersion('android','8'),null);
});
