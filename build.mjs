import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {routes,body,albums,escape as E,fileFor,labName,labAlias,identity} from './view.mjs';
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
        const sources=f.options?.multiple?value:[value];
        if(!Array.isArray(sources))throw Error(file.path+' • '+f.label+' 항목에 사진 목록을 입력하세요.');
        for(const src of sources){
          if (typeof src!=='string'||!/^\/?media\/[^?#\\]+\.(?:png|jpg|jpeg|webp|gif|avif|jfif)$/i.test(src)||src.includes('..'))throw Error(file.path+' • 확인이 필요한 이미지 경로 '+src);
          const fileName=src.replace(/^\//,'');
          if(!fs.existsSync('public/'+fileName))throw Error(file.path+' • 파일이 없습니다. '+fileName);
          media.add(fileName);
        }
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
// The public site and the browser's draft preview share the generated stylesheet.
fs.appendFileSync('dist/style.css', `
.welcome:has(.lab-identity){padding-block:clamp(34px,4.4vw,64px) clamp(27px,2.45vw,42px)}
.welcome:has(.lab-identity) p{margin-top:15px}
.lab-identity,.lab-summary,.faculty-identity{font-family:"Pretendard","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;word-break:keep-all}
.lab-identity{display:inline-block;color:#334798;text-decoration:none;font-weight:600;letter-spacing:-.02em;margin-top:11px;line-height:1.65}
.lab-identity:hover,.lab-identity:focus-visible{text-decoration:underline}
.lab-summary{border-top:1px solid #cfd4df;margin-top:1.45em;padding:1em 0 .45em;color:#252d3b;font-size:1rem;line-height:1.75}
.lab-summary nav{display:flex;flex-wrap:wrap;gap:.25em 1.45em;margin-top:.65em;font-size:.93rem;color:#334798;font-weight:600}
.faculty-identity{margin:-.7rem 0 1.2rem 2px;line-height:1.65;color:#334798}
@media(max-width:650px){
 .home .floating{right:4px;width:clamp(36px,9.8vw,46px);border-radius:12px}
 .lab-identity,.lab-summary{font-size:.93rem}
 .lab-summary nav{gap:.45em 1.1em;font-size:.87rem}
 .faculty-identity{margin:.6rem 0;text-align:center;font-size:.9rem}
}
`);
const who=identity(content);
const {contact,home,professor}=content;
const titles={
 home:who.koLab?`${labName} | ${who.koLab}`:`${labName} | ${professor.name} | ${contact.university}`,
 members:who.isKim?`김병수 교수 (Byeongsu Kim) & Members | ${labName}`:`${professor.name} & Members | ${labName}`,
 research:`Research in Quantum Dots, Photodetection and LiDAR | ${labName}`,
 publications:`Publications, Patents and Conferences | ${labName}`,
 gallery:`Lab Gallery | ${labName} · ${contact.university}`,
 contact:`Contact ${labName} | ${contact.university}`
};
const descriptions={
 home:who.isKim?'울산대학교 김병수 교수가 이끄는 Q-SPARK Lab은 콜로이드 양자점, 단일광자 검출기, 적외선 센서와 LiDAR를 연구합니다. 연구 주제, 구성원, 논문과 모집 안내를 확인하세요.':`${home.subtitle} at ${contact.university}. Research, publications and members of ${labName}.`,
 members:who.isKim?'울산대학교 김병수 교수님의 학력과 연락처, 전기전자융합학부 Q-SPARK Lab 대학원생과 학부연구생의 연구 분야를 소개합니다.':`Meet ${professor.name} and the researchers at ${labName}, ${contact.university}.`,
 research:`How ${labName} studies colloidal quantum dots, single-photon detectors, quantum information, AI and LiDAR at ${contact.university}.`,
 publications:`Journal articles, patents and conference presentations by ${professor.name} and the ${labName} team at ${contact.university}.`,
 gallery:who.atUlsan?'울산대 QSPARK Lab의 학회 발표와 연구회 참석 기록, 스승의 날과 연구실 모임 사진을 모았습니다.':`Photos from research meetings, conferences and group activities at ${labName}, ${contact.university}.`,
 contact:(who.isKim?'울산대학교 QSPARK Lab 방문 안내와 김병수 교수 연구실 연락처. ':`Visit ${labName} at ${contact.university}. `)+contact.address
};
const root=base+'/';
const asset=s=>root+s.replace(/^\//,'').split('/').map(encodeURIComponent).join('/');
function linkedData(key,url,title,description,album){
 const siteId=root+'#website',labId=root+'#lab',uniId=root+'#university';
 const professorId=root+'members.html#professor';
 const ref=id=>({'@id':id});
 const isHome=key==='home';
 const page={
  '@type':key==='contact'?'ContactPage':key==='members'?'AboutPage':'WebPage',
  '@id':url+'#webpage',url,name:title,description,
  isPartOf:ref(siteId),about:ref(labId),
  ...(isHome?{mainEntity:ref(labId)}:key==='members'?{mainEntity:ref(professorId)}:{})
 };
 if(album){
  page['@type']='ImageGallery';
  page.image=album.photos.map(asset);
  page.thumbnailUrl=asset(album.cover);
 }
 const graph=[page];
 if(isHome){
  graph.push({
   '@type':'WebSite','@id':siteId,url:root,name:labName,
   alternateName:[labAlias,labAlias+' Lab',home.subtitle],publisher:ref(labId)
  });
 }
 if(isHome || key==='members'){
  graph.push({
   '@type':'CollegeOrUniversity','@id':uniId,name:contact.university,
   ...(who.atUlsan?{alternateName:['울산대학교','울산대'],url:'https://www.ulsan.ac.kr/'}:{})
  },{
   '@type':'ResearchOrganization','@id':labId,name:labName,url:root,
   alternateName:[labAlias,labAlias+' Lab',home.subtitle,who.koLab].filter(Boolean),
   logo:asset(contact.logo),email:contact.email,telephone:contact.phone,
   address:contact.address,parentOrganization:ref(uniId),member:ref(professorId)
  },{
   '@type':'Person','@id':professorId,name:who.name,
   ...(who.isKim?{alternateName:who.name==='김병수'?'Byeongsu Kim':'김병수'}:{}),
   jobTitle:'Professor',url:professorId,image:asset(professor.photo),
   worksFor:ref(uniId),affiliation:ref(labId)
  });
 }
 return {'@context':'https://schema.org','@graph':graph};
}
const urls=[];
function render(key,album=null,index=null){
 const filename=album?.filename||fileFor(key);
 const url=root+(album?.url??(key==='home'?'':filename));
 const title=album?[album.heading,album.subtitle,'Gallery',labName].filter(Boolean).join(' | '):titles[key];
 const description=album?[album.heading,album.subtitle,album.count,labName].filter(Boolean).join(' · '):descriptions[key];
 urls.push(url);
 const meta=base?`<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${E(asset(album?.cover||contact.logo))}">
<script type="application/ld+json">${JSON.stringify(linkedData(key,url,title,description,album)).replaceAll('<','\\u003c')}</script>`:'';
 write(filename,`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${E(title)}</title>
<meta name="description" content="${E(description)}">
<meta name="robots" content="${base?'index,follow':'noindex,nofollow'}">
<meta property="og:site_name" content="${labName}">
<meta property="og:type" content="website"><meta property="og:title" content="${E(title)}">
<meta property="og:description" content="${E(description)}">
${meta}
<link rel="icon" href="${E(contact.logo.replace(/^\//,''))}">
<link rel="stylesheet" href="style.css">
<script defer src="site.js"></script>
</head><body class="${key}">${body(key,content,index)}</body></html>`);
}
for(const key of Object.keys(routes))render(key);
albums(content).forEach((album,i)=>render('gallery',album,i));
if(base)write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url=>'<url><loc>'+url+'</loc></url>').join('\n')}\n</urlset>`);
write('robots.txt',base?'User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
console.log('Built',urls.length,'pages and',media.size,'images.',base||'Private preview');
