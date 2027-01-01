import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const a = source.indexOf('var passwordResetBusy=');
const b = source.indexOf('function bootCloud(){', a);
const functions = source.slice(a, b);
assert.ok(a >= 0 && b > a);

function createApp() {
  const storage = new Map(), inputs = new Map(), calls = { reset: [], updated: [], signOut: [], entered: 0, auth: [] };
  const user = { id: 'u1', email: 'owner@example.test' };
  const element = id => {
    if (!inputs.has(id)) inputs.set(id, { value: '', textContent: '', hidden: id === 'recovery-form', disabled: false,
      classList: { contains: () => false }, onclick: null, addEventListener() {}, checkValidity: () => true, focus() {} });
    return inputs.get(id);
  };
  let listener;
  const auth = {
    resetPasswordForEmail: async (email, options) => { calls.reset.push({ email, options }); return { error: null }; },
    updateUser: async params => { calls.updated.push(params); return { error: null }; },
    signOut: async options => { calls.signOut.push(options); return { error: null }; },
    getUser: async () => ({ data: { user }, error: null }),
    getSession: async () => ({ data: { session: { user } }, error: null }),
    onAuthStateChange: cb => { listener = cb; },
  };
  const ctx = {
    window: { sb: { auth }, __gofitRecoveryHint: false },
    sbUser: user, sessionStorage: { getItem: k => storage.get(k), setItem: (k,v) => storage.set(k,v), removeItem: k => storage.delete(k) },
    $: element,
    showAuth: (text,recovery) => { calls.auth.push({ text,recovery: !!recovery }); element('auth').hidden = false; element('recovery-form').hidden = !recovery; element('am').textContent = text; },
    sayAuth: (msg,text) => { msg.textContent = text; },
    setAuthBusy: () => {}, authRedirect: () => 'https://gofit-coach.com/',
    readOAuthError: () => '', clearAuthParams: () => {}, setAuthWait: () => {},
    enterApp: async () => { calls.entered++; },
    authGo: () => {}, authGoogle: () => {}, setTimeout, Date,
  };
  vm.createContext(ctx);
  vm.runInContext(functions, ctx);
  return { ctx, auth, element, calls, user, emit: (event, session) => listener(event,session) };
}

test('forgot password sends reset link to the entered email using allowlisted root', async () => {
  const { ctx, element, calls } = createApp();
  element('ae').value = 'owner@example.test';
  await ctx.forgotPassword();
  assert.equal(calls.reset.length, 1);
  assert.equal(calls.reset[0].email, 'owner@example.test');
  assert.equal(calls.reset[0].options.redirectTo, 'https://gofit-coach.com/');
  assert.match(element('am').textContent,/If a GoFit account exists/);
});
test('missing email never sends a reset request', async () => {
  const { ctx, calls } = createApp();
  await ctx.forgotPassword();
  assert.equal(calls.reset.length, 0);
});
test('account change password sends only to the authenticated email', async () => {
  const { ctx, element, calls } = createApp();
  element('ae').value = 'other@example.test';
  await ctx.requestAccountPasswordChange(element('change'));
  assert.equal(calls.reset[0].email, 'owner@example.test');
});
test('a normal authenticated session cannot submit a recovery password', async () => {
  const { ctx, calls, element } = createApp();
  element('new-password').value = 'test-password-1';
  element('confirm-password').value = 'test-password-1';
  await ctx.saveNewPassword();
  assert.equal(calls.updated.length, 0);
});
test('mismatched confirmation blocks password update', async () => {
  const { ctx, calls, element } = createApp();
  ctx.rememberPasswordRecovery('u1');
  element('new-password').value = 'test-password-1';
  element('confirm-password').value = 'test-password-2';
  await ctx.saveNewPassword();
  assert.equal(calls.updated.length, 0);
  assert.match(element('am').textContent,/do not match/);
});
test('verified recovery changes password and globally revokes other sessions', async () => {
  const { ctx, calls, element } = createApp();
  ctx.rememberPasswordRecovery('u1');
  element('new-password').value = 'test-password-1';
  element('confirm-password').value = 'test-password-1';
  await ctx.saveNewPassword();
  assert.equal(calls.updated.length,1);
  assert.equal(calls.signOut[0].scope, 'global');
  assert.equal(element('new-password').value, '');
  assert.equal(ctx.passwordRecoveryId(), '');
  assert.match(calls.auth.at(-1).text,/Password updated/);
});
test('account changes during recovery cannot update a different user', async () => {
  const { ctx, calls, element, auth } = createApp();
  ctx.rememberPasswordRecovery('u1');
  element('new-password').value = 'test-password-1';
  element('confirm-password').value = 'test-password-1';
  auth.getUser = async () => ({ data: { user: { id:'other' } },error:null });
  await ctx.saveNewPassword();
  assert.equal(calls.updated.length,0);
});
test('recovery session opens reset form rather than normal dashboard', async () => {
  const { ctx, calls, element } = createApp();
  ctx.window.__gofitRecoveryHint = true;
  ctx.rememberPasswordRecovery('u1');
  await ctx.startGoFit();
  assert.equal(calls.entered,0);
  assert.equal(element('recovery-form').hidden,false);
});
test('normal login still enters dashboard', async () => {
  const { ctx, calls } = createApp();
  await ctx.startGoFit();
  assert.equal(calls.entered,1);
});
test('invalid/expired recovery link with no session never enters dashboard', async () => {
  const { ctx, auth, calls } = createApp();
  ctx.window.__gofitRecoveryHint = true;
  auth.getSession = async () => ({data:{session:null},error:null});
  await ctx.startGoFit();
  assert.equal(calls.entered,0);
  assert.match(calls.auth.at(-1).text,/invalid or expired/);
});
test('password reset reports failed session revocation without falsely claiming success', async () => {
  const { ctx, auth, element, calls } = createApp();
  ctx.rememberPasswordRecovery('u1');
  element('new-password').value = 'test-password-1';
  element('confirm-password').value = 'test-password-1';
  auth.signOut=async()=>({error:{message:'network'}});
  await ctx.saveNewPassword();
  assert.match(calls.auth.at(-1).text,/Other sessions may still be active/);
});

test('an invalid recovery URL cannot use an existing normal session to change password', async () => {
  const { ctx, calls, element } = createApp();
  ctx.window.__gofitRecoveryHint = true;
  // The already signed-in user is not a verified recovery session.
  ctx.waitForPasswordRecovery=async()=>{};
  await ctx.startGoFit();
  assert.equal(calls.entered,0);
  assert.equal(element('recovery-form').hidden,true);
  assert.match(calls.auth.at(-1).text,/invalid or expired/);
});
test('a verified recovery auth event can open the recovery form', async () => {
  const { ctx, calls, element, user, emit } = createApp();
  ctx.listenAuth();
  emit('PASSWORD_RECOVERY',{user});
  await new Promise(resolve=>setTimeout(resolve,5));
  assert.equal(element('recovery-form').hidden,false);
  assert.equal(calls.entered,0);
});
test('a delivery failure is not presented as a successfully requested reset', async () => {
  const { ctx, auth, calls } = createApp();
  auth.resetPasswordForEmail=async()=>({error:{status:500,message:'mail provider failure'}});
  assert.equal(await ctx.sendPasswordReset('owner@example.test'),'network');
  assert.equal(calls.updated.length,0);
});
test('explicit all-device sign-out uses global scope and clears session only on success', async () => {
  const { ctx, calls, element } = createApp();
  await ctx.signOut(element('signout'));
  assert.equal(calls.signOut[0].scope,'global');
  assert.equal(ctx.sbUser,null);
  assert.match(calls.auth.at(-1).text,/Other devices/);
});
test('global sign-out failure does not falsely report revoked sessions', async () => {
  const { ctx, auth, element, calls } = createApp();
  auth.signOut=async()=>({error:{message:'network'}});
  await ctx.signOut(element('signout'));
  assert.equal(ctx.sbUser.id,'u1');
  assert.equal(calls.auth.length,0);
  assert.match(element('password-change-msg').textContent,/Could not sign out all devices/);
});
