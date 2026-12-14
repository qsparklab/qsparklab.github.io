import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileFor,body,routes,identity,labName,labAlias} from './view.mjs';
import {schema} from './schema.mjs';
const read=p=>fs.readFileSync(p,'utf8');
const data=JSON.parse(read('dist/admin/data.json')).data;
const base=process.env.SITE_URL?.replace(/\/+$/,'');
if(process.env.GITHUB_ACTIONS)assert.ok(base,'Missing Pages URL');
for(const s of schema.content)assert.deepEqual(data[s.name],JSON.parse(read(s.path)));
const titles=new Set(),descriptions=new Set();
for(const k of Object.keys(routes)){
 const file=fileFor(k),html=read('dist/'+file);
 assert.ok(html.includes(body(k,data)));
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
 const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
 assert.ok(title?.includes(labName) && description, file+' missing title or description');
 assert.ok(!titles.has(title) && !descriptions.has(description),file+' duplicate title or description');
 titles.add(title);
 descriptions.add(description);
 const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,file+' duplicate IDs');
 for(const m of html.matchAll(/(?:aria-controls|data-open)="([^"]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
 for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g)){
   const url=m[1];
   if(/^(https?:|mailto:|tel:|#)/i.test(url))continue;
   const [href,fragment]=url.split('#');
   const target=path.join('dist',decodeURIComponent(href.split('?')[0]));
   assert.ok(fs.existsSync(target),file+': '+url);
   const resolved=fs.statSync(target).isDirectory()?path.join(target,'index.html'):target;
   assert.ok(fs.statSync(resolved).isFile(),file+': '+url);
   if(fragment)assert.ok(read(resolved).includes('id="'+decodeURIComponent(fragment)+'"'),file+': '+url);
 }
 if(base){
   assert.ok(html.includes('content="index,follow"'));
   const url=base+'/'+(k==='home'?'':file);
   assert.ok(read('dist/sitemap.xml').includes('<loc>'+url+'</loc>'));
   assert.ok(html.includes('rel="canonical" href="'+url+'"'));
   const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
   const entity=type=>graph.find(n=>n['@type']===type);
   assert.equal(graph[0].url,url);
   if(k==='home'){
    assert.equal(entity('WebSite').url,base+'/');
    assert.equal(entity('WebSite').name,labName);
    assert.ok(entity('WebSite').alternateName.includes(labAlias));
    assert.equal(entity('WebSite').publisher['@id'],entity('ResearchOrganization')['@id']);
    if(identity(data).isKim) assert.ok(title.includes('울산대학교 김병수 교수'));
   }
   if(k==='home'||k==='members'){
    const person=entity('Person'),lab=entity('ResearchOrganization');
    assert.equal(person.name,identity(data).name);
    assert.equal(person.affiliation['@id'],lab['@id']);
    assert.equal(lab.parentOrganization['@id'],entity('CollegeOrUniversity')['@id']);
    assert.equal(person.url,base+'/members.html#professor');
   }
 }else{
   assert.ok(html.includes('noindex,nofollow'));
   assert.ok(!html.includes('rel="canonical"'));
 }
}
// Ownership verification must survive every CMS update.
for(const file of fs.readdirSync('public').filter(f=>/^google[\w-]+\.html$/.test(f))){
 assert.deepEqual(fs.readFileSync('public/'+file),fs.readFileSync('dist/'+file));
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
