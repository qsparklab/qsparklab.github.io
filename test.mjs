import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileFor,body,routes} from './view.mjs';
import {schema} from './schema.mjs';
const read=p=>fs.readFileSync(p,'utf8');
const data=JSON.parse(read('dist/admin/data.json')).data;
const base=process.env.SITE_URL?.replace(/\/+$/,'');
if(process.env.GITHUB_ACTIONS)assert.ok(base,'Missing Pages URL');
for(const s of schema.content)assert.deepEqual(data[s.name],JSON.parse(read(s.path)));
for(const k of Object.keys(routes)){
 const file=fileFor(k),html=read('dist/'+file);
 assert.ok(html.includes(body(k,data)));
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,file+' duplicate IDs');
 for(const m of html.matchAll(/(?:aria-controls|data-open)="([^"]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
 for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g)){
   const url=m[1];
   if(/^(https?:|mailto:|tel:|#)/i.test(url))continue;
   assert.ok(fs.existsSync(path.join('dist',decodeURIComponent(url))),file+': '+url);
 }
 if(base){
   assert.ok(html.includes('content="index,follow"'));
   const url=base+'/'+(k==='home'?'':file);
   assert.ok(read('dist/sitemap.xml').includes('<loc>'+url+'</loc>'));
   assert.ok(html.includes('rel="canonical" href="'+url+'"'));
 }else assert.ok(html.includes('noindex,nofollow'));
}
assert.ok(read('dist/admin/index.html').includes('noindex,nofollow'));
const fake=structuredClone(data);
fake.home.title='<script>untrusted input</script>';
assert.ok(!body('home',fake).includes(fake.home.title));
fake.journals.items=[{title:'Demo',link:'javascript:alert(1)',authors:'A.',journal:'Journal'}];
assert.ok(!body('publications',fake).includes('javascript:'));
fake.news.items=[{title:'Example',date:'2026-01-01'}];
assert.ok(body('home',fake).includes('Example'));
console.log('Verified links, accessible controls, all editable files, escaping, navigation and indexing settings.');
