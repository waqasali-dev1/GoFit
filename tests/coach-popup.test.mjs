import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const file=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
test('shared coach and scan dialog has safe-area-aware bounds and no gradient or backdrop blur',()=>{
  const css=file('js/coach.css');
  assert.match(css,/--coach-top: max\(12px, calc\(env\(safe-area-inset-top, 0px\) \+ 10px\)\)/);
  assert.match(css,/max-height: calc\(100dvh - var\(--coach-top\) - var\(--coach-bottom\)\)/);
  assert.doesNotMatch(css,/backdrop-filter:\s*blur\(/);
  const header=css.match(/#gfCoach header\s*\{([^}]+)\}/)[1];
  assert.match(header,/background: var\(--chead\)/);
  assert.match(header,/flex: none/);
  assert.doesNotMatch(header,/gradient/);
});
test('close button is high contrast, accessible and at least 48px square',()=>{
  const css=file('js/coach.css'),js=file('js/coach.js');
  assert.match(js,/btn\(top, "", \(\) => dialog.close\(\), "coachClose"\)/);assert.match(js,/close.setAttribute\("aria-label", T\(24\)\)/);assert.match(js,/M6 6l12 12M18 6L6 18/);
  const rule=css.match(/#gfCoach header button.coachClose\s*\{([^}]+)\}/)[1];
  assert.match(rule,/background: #ff751a/);assert.match(rule,/color: #18100a/);
  assert.match(rule,/min-width: 48px/);assert.match(rule,/min-height: 48px/);
  assert.match(css,/grid-template-columns: minmax\(0, 1fr\) auto 48px/);
  assert.match(css,/button.coachClose:focus-visible/);
});
test('updated popup styles and script are versioned in both app and service worker',()=>{
  const index=file('index.html'),sw=file('sw.js');
  for(const asset of ['js/coach.css?v=120','js/coach.js?v=120-popup']){
    assert.ok(index.includes(asset));assert.ok(sw.includes(asset));
  }
  assert.match(sw,/gofit-v\d+-[a-z0-9-]+/);
});
