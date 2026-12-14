import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {routes,body,escape as E,fileFor} from './view.mjs';
import {schema} from './schema.mjs';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const base=(process.env.SITE_URL||'').replace(/\/+$/,'');
if(base && !/^https:\/\/[\w.-]+(?:\/[\w.-]+)*$/i.test(base)) throw Error('Invalid URL');
const repo=process.env.GITHUB_REPOSITORY||'';
const content={};
const media=new Set();
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const write=(file,v)=>fs.writeFileSync('dist/'+file,v);
for (const file of schema.content) {
  const data=read(file.path);
  content[file.name]=data;
  const validate=(obj,fields)=>{
    for(const f of fields){
      const value=obj[f.name];
      if(f.required && (value==null||!String(value).trim())) throw Error(file.path+' • '+f.label+' 항목을 입력하세요.');
      if(f.list){
        if (value!=null&&!Array.isArray(value))throw Error(file.path+' needs an array');
        for(const child of value||[])validate(child,f.fields);
      } else if (f.type==='image'&&value) {
        if (!/^\/?media\/[^?#\\]+\.(?:png|jpg|jpeg|webp|gif|avif|jfif)$/i.test(value)||value.includes('..'))throw Error(file.path+' • 확인이 필요한 이미지 경로 '+value);
        const fileName=value.replace(/^\//,'');
        if(!fs.existsSync('public/'+fileName))throw Error(file.path+' • 파일이 없습니다. '+fileName);
        media.add(fileName);
      } else if(f.type==='select'&&!f.options.values.includes(value))throw Error(file.path+' • '+value);
      else if(f.name==='link'&&value&&!/^(?:https?:\/\/\S+|10\.\d{4,9}\/\S+)$/i.test(value))throw Error('링크 또는 DOI를 확인하세요. '+value);
    }
  };
  validate(data,file.fields);
}
fs.rmSync('dist',{recursive:true,force:true});
fs.mkdirSync('dist',{recursive:true});
fs.cpSync('public','dist',{recursive:true,filter:p=>p!=='public/media'});
for(const name of media){
  fs.mkdirSync(path.dirname('dist/'+name),{recursive:true});
  fs.copyFileSync('public/'+name,'dist/'+name);
}
for(const f of ['view.mjs','schema.mjs'])fs.copyFileSync(f,'dist/admin/'+f);
write('admin/index.html',fs.readFileSync('public/admin/index.html','utf8').replace('../media/logo.webp','../'+E(content.contact.logo.replace(/^\//,''))));
write('admin/data.json',JSON.stringify({data:content,repo}));
const descriptions={
 home:'울산대학교 김병수 교수 연구실 Q-SPARK Lab. Quantum photonics, colloidal quantum dots, photon detectors and LiDAR at the University of Ulsan.',
 members:'Prof. Byeongsu Kim and the researchers of Q-SPARK Lab, University of Ulsan. 울산대학교 김병수 교수 연구실 구성원.',
 research:'Quantum dot synthesis, single-photon detection, quantum qubits, LiDAR sensors, and AI for photonics at Q-SPARK Lab.',
 publications:'Journal articles, conference presentations and patents from Prof. Byeongsu Kim and Q-SPARK Lab at the University of Ulsan.',
 gallery:'Research meetings, conferences and group photos from Q-SPARK Lab, University of Ulsan.',
 contact:'Visit Q-SPARK Lab, University of Ulsan. '+content.contact.address
};
const urls=[];
for(const [key,title] of Object.entries(routes)){
 const filename=fileFor(key);
 const url=base+'/'+(key==='home'?'':filename);
 urls.push(url);
 const pageTitle=(key==='home'?'':title+' | ')+'Q-SPARK Lab | '+content.professor.name+' | '+content.contact.university;
 const data={'@context':'https://schema.org','@type':'ResearchOrganization',name:'Q-SPARK Lab',alternateName:content.home.subtitle,parentOrganization:{'@type':'CollegeOrUniversity',name:content.contact.university},email:content.contact.email,...(base?{url:base+'/',logo:base+content.contact.logo}:{})};
 write(filename,`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${E(pageTitle)}</title>
<meta name="description" content="${E(descriptions[key])}">
<meta name="robots" content="${base?'index,follow':'noindex,nofollow'}">
<meta property="og:type" content="website"><meta property="og:title" content="${E(pageTitle)}">
<meta property="og:description" content="${E(descriptions[key])}">
${base?`<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:image" content="${E(base+content.contact.logo)}">`:''}
<link rel="icon" href="${E(content.contact.logo.replace(/^\//,''))}">
<link rel="stylesheet" href="style.css">
<script type="application/ld+json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>
<script defer src="site.js"></script>
</head><body class="${key}">${body(key,content)}</body></html>`);
}
if(base)write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url=>'<url><loc>'+url+'</loc></url>').join('\n')}\n</urlset>`);
write('robots.txt',base?'User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
console.log('Built',urls.length,'pages and',media.size,'images.',base||'Private preview');

