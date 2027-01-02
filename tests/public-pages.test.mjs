import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = new URL('../',import.meta.url);
const file = name => readFileSync(new URL(name,root),'utf8');
const pages = ['welcome','workouts','nutrition','guides'];
test('each landing page is static, crawlable, canonical and links to the app',()=>{
  for(const page of pages){
    const html=file(page+'.html');
    assert.match(html,/<h1>/);
    assert.equal((html.match(/<h1>/g)||[]).length,1);
    assert.ok(html.includes('href="https://gofit-coach.com/'+page+'"'));
    assert.ok(html.includes('href="index.html"'));
    assert.ok(html.includes('content="index,follow"'));
    assert.doesNotMatch(html,/supabase\.co|createClient|access_token/);
    assert.doesNotMatch(html,/<iframe/);
    for(const [,url] of html.matchAll(/(?:href|src)="([^"?#]+)[^"]*"/g)){
      if(!url.startsWith('http')&&!url.startsWith('mailto:')&&!url.startsWith('#')){
        assert.ok(existsSync(new URL(url,root)),page+' missing '+url);
      }
    }
  }
});
test('app and marketing pages use the same GA measurement ID; all videos are verified channel IDs',()=>{
  const app=file('index.html'), site=file('files/marketing/site.js');
  const id=app.match(/gtag\/js\?id=(G-[A-Z0-9]+)/)[1];
  assert.ok(site.includes(id));
  assert.ok(app.includes('href="welcome.html"'));
  for(const page of pages){
    const html=file(page+'.html');
    assert.ok(html.includes('https://www.youtube.com/@gofitapp'));
    for(const [,id] of html.matchAll(/data-video="([^"]+)"/g)){
      assert.match(id,/^[\w-]{11}$/);
      assert.ok(existsSync(new URL('files/marketing/'+id+'.jpg',root)));
      assert.ok(html.includes('https://www.youtube.com/shorts/'+id));
    }
  }
  assert.ok(site.includes('youtube-nocookie.com/embed/'));
});
test('PWA and native app entry remain at root while public sitemap and build are included',()=>{
  const m=JSON.parse(file('manifest.webmanifest'));
  assert.equal(m.start_url,'./');assert.equal(m.id,'./');
  const sw=file('sw.js');
  assert.ok(sw.includes('gofit-v118-studio-menu'));
  assert.ok(sw.includes('marketing'));
  assert.ok(file('robots.txt').includes('https://gofit-coach.com/sitemap.xml'));
  for(const page of pages)assert.ok(file('sitemap.xml').includes('<loc>https://gofit-coach.com/'+page+'</loc>'));
  for(const name of ['build-site.sh','.github/workflows/deploy-pages.yml']){
    const build=file(name);
    assert.ok(build.includes('robots.txt sitemap.xml'));
    assert.ok(build.includes('files'));
  }
});
test('all four public pages have accessible mobile navigation with the same links as desktop',()=>{
  for(const page of pages){
    const html=file(page+'.html');
    assert.match(html,/<details class="mobile-menu"><summary aria-label="Open navigation menu">/);
    const desktop=html.match(/<nav class="navlinks desktop-nav"[^>]*>(.*?)<\/nav>/)[1];
    const mobile=html.match(/<nav class="navlinks mobile-links"[^>]*>(.*?)<\/nav>/)[1];
    assert.equal(desktop,mobile);
  }
  const css=file('files/marketing/site.css');
  assert.match(css,/\.top \.desktop-nav\{display:none\}/);
  assert.match(css,/\.mobile-menu:not\(\[open\]\) \.mobile-links\{display:none\}/);
});
test('shared renderer is Studio-only and shows loading until the first successful 3D frame',()=>{
  const viewer=file('js/viewer/anatomy-viewer.js');
  assert.doesNotMatch(viewer,/getContext\("2d"\)|button\("Classic"|useGPU|\bframe\(/);
  assert.match(viewer,/Loading 3D Studio/);
  assert.match(viewer,/canvas.hidden=true/);
  assert.match(viewer,/gpu.draw\(state,width,height,zoom\);\s*if\(!ready\)\{ready=true;canvas.hidden=false/);
  assert.match(viewer,/Retry 3D demo/);
  assert.match(viewer,/if\(disposed\)return;/);
});
