// HTML is generated at build time. The local editor uses these same templates.
export const routes={home:'Home',members:'Members',research:'Research',publications:'Publications',gallery:'Gallery',contact:'Contact'};
export const fileFor=key=>(key==='home'?'index':key)+'.html';
// Link to the same home URL published in the sitemap, including project sites.
const routeHref=key=>key==='home'?'./':fileFor(key);
export const labName='Q-SPARK Lab';
export const labAlias='QSPARK';
export function identity(d){
 const name=d.professor.name.trim().replace(/^Prof(?:essor)?\.?\s+/i,'');
 const atUlsan=/^University of Ulsan$/i.test(d.contact.university.trim());
 // Do not retain this Korean faculty identity if the CMS changes the principal investigator.
 const isKim=atUlsan && /^(?:Byeongsu Kim|Kim,? Byeongsu|김병수)$/i.test(name);
 return {name,atUlsan,isKim,koLab:isKim?'울산대학교 김병수 교수 연구실':''};
}
export const escape=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const E=escape, lines=v=>String(v||'').split(/\r?\n/).filter(x=>x.trim()), br=v=>E(v).replace(/\r?\n/g,'<br>');
const items=v=>Array.isArray(v?.items)?v.items:[];
const web=u=>/^https?:\/\/[^\s]+$/i.test(u||'')?E(u):'';
const href=u=>web(/^10\.\d{4,9}\//.test(u)?'https://doi.org/'+u:u);
const external=(url,label)=>web(url)?`<a href="${web(url)}" target="_blank" rel="noopener noreferrer">${E(label)}</a>`:E(label);
const email=v=>v?`<a href="mailto:${E(v)}">${E(v)}</a>`:'';
const tel=v=>`<a href="tel:${E(String(v||'').replace(/[^\d+]/g,''))}">${E(v)}</a>`;
function imageSrc(src) {
  if(!src) return '';
  if(/^data:image\/(webp|jpeg|png|gif);base64,/.test(src))return E(src);
  if(!/^\/?media\//.test(src)||src.includes('..')||src.includes('\\'))return '';
  return src.replace(/^\//,'').split('/').map(encodeURIComponent).join('/');
}
const img=(src,alt='',cls='',lazy=false)=>imageSrc(src)?`<img class="${cls}" src="${imageSrc(src)}" alt="${E(alt)}" ${lazy?'loading="lazy"':''}>`:'';
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true">${{
  mail:'<rect x="2" y="5" width="20" height="14" rx=".5"/><path d="m2 6 10 7 10-7"/>',
  phone:'<path d="M5 3h4l1 5-2 2c1 2 4 5 6 6l2-2 5 1v4c0 1-1 2-2 2C11 21 3 13 3 5c0-1 1-2 2-2Z"/>',
  office:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M9 7V4h6v3M2 12q10 4 20 0M12 13v3"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  chat:'<path fill="currentColor" stroke="none" d="M12 2A10 10 0 0 0 4 18L2 23l6-2A10 10 0 1 0 12 2Z"/><path d="M8 10h8M8 14h6" stroke="#3d4dad"/>'
}[name]}</svg>`;
const close=`<button class="close" data-close aria-label="Close">${icon('close')}</button>`;
const list=v=>lines(v).map(t=>`<li>${E(t)}</li>`).join('');
function emph(v,words){
 let s=E(v);
 for(const w of words.filter(Boolean))s=s.replaceAll(E(w),()=>'<strong>'+E(w)+'</strong>');
 return s;
}
function header(key,c){
 return `<header class="mast frame"><a href="./" class="brand" aria-label="Q-SPARK Lab home">${img(c.logo,'Q-SPARK')}</a><button class="menu" aria-controls="site-nav" aria-expanded="false" aria-label="Menu"><span></span><span></span><span></span></button><nav id="site-nav" aria-label="Main navigation">${Object.entries(routes).map(([k,t])=>`<a href="${routeHref(k)}" ${key===k?'aria-current="page"':''}>${t}</a>`).join('')}</nav></header>`;
}
function footer(c,r,key){
 return `<footer>${img(c.logo,'Q-SPARK','footlogo',true)}<div class="affiliation">${external(c.departmentUrl,c.department)} <span>|</span> ${external(c.collegeUrl,c.college)}<br>${E(c.university)}</div>
 <div class="addresses"><p>Address : ${E(c.address)}</p><p>Phone : ${tel(c.phone)}</p><p>Mail : ${email(c.email)}</p></div>
 ${c.image==='/media/contact1.webp'&&key==='contact'?'<p class="credit"><a target="_blank" rel="noopener noreferrer" href="https://science.nasa.gov/earth/earth-observatory/tokyo-at-night-8683/">Tokyo at Night</a> · Dan Tani / NASA · ISS016-E-27586</p>':''}</footer>
 <button class="floating" data-open="inquiry" aria-label="Contact Q-SPARK Lab">${icon('chat')}</button>
 <dialog id="inquiry" class="inquiry">${close}<h2>Contact Us</h2><p>${icon('mail')} ${email(c.email)}</p><p>${icon('phone')} ${tel(c.phone)}</p><a href="contact.html">Directions</a></dialog>
 ${r.enabled?`<dialog class="recruitment" id="recruitment" lang="ko">${close}<div class="notice-brand">${img(c.logo,'Q-SPARK')}</div><h2>${E(r.heading)}</h2><p>${E(r.subtitle)}</p><div class="field"><strong>${E(r.fieldTitle)}</strong><ul>${list(r.fields)}</ul></div><h3>${E(r.closing)}</h3><p>${E(r.closingEn)}</p><strong class="invite">Email: ${email(c.email)}</strong></dialog>`:''}`;
}
function home(d){
 const h=d.home;
 const intro=h.introduction.split(/\r?\n\s*\n/).map(t=>`<p>${emph(t,['Quantum Photonics and Semiconductor Device Technologies','ultra-sensitive infrared sensors','photon-qubit–based quantum applications.','high-precision LiDAR sensors for wearable and mobile platforms.']).replace(/\r?\n/g,'<br>')}</p>`).join('');
 return `<div class="welcome"><h1>${E(h.title)}</h1><p>${E(h.subtitle)}</p></div>
 <div class="hero frame">${img(h.image,'','hero-img')}</div><article class="intro">${intro}</article>
 <section class="news"><h2>${E(h.newsTitle)}</h2><p>${E(h.newsSubtitle)}</p>${items(d.news).map(n=>`<article>${img(n.image,n.title,'',true)}<div><time>${E(n.date)}</time><h3>${external(href(n.link)?(n.link.startsWith('10.')?'https://doi.org/':'')+n.link:'',n.title)}</h3><p>${br(n.description)}</p></div></article>`).join('')}</section>`;
}
function tabset(tabs){
 return `<div class="tabset"><div class="tabs" role="tablist" aria-label="Categories">${tabs.map(([id,label],i)=>`<button id="tab-${id}" role="tab" aria-controls="${id}" aria-selected="${!i}" tabindex="${i?-1:0}">${label}</button>`).join('')}</div>${tabs.map(([id,label,body],i)=>`<section role="tabpanel" id="${id}" aria-labelledby="tab-${id}" tabindex="0" ${i?'hidden':''}>${body||'<p class="empty">No entries yet.</p>'}</section>`).join('')}</div>`;
}
function professor(d){
 const p=d.professor,c=d.contact;
 const who=identity(d);
 return `<div class="prof-card"><div class="prof-top">${img(p.photo,who.isKim?p.name+" (김병수 교수)":p.name)}<div><h2>${E(p.name).replace(/^Prof\./,'<small>Prof.</small>')}</h2><p class="quote">${br(p.intro)}</p><p>${icon('mail')}${email(c.email)}</p><p>${icon('office')}<span>${br(p.office)}</span></p><p>${icon('phone')}${tel(c.phone)}</p></div></div>
 <section class="education"><h3>EDUCATION</h3><div>${lines(p.education).map(x=>`<p>${E(x)}</p>`).join('')}</div></section></div>`;
}
// Match literal text in the original citation, never inside escaped HTML or generated tags.
function detailText(value,highlights){
 const terms=[...new Set(lines(highlights).map(t=>t.trim()))].sort((a,b)=>b.length-a.length);
 if(!terms.length)return br(value);
 const literal=term=>term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const pattern=new RegExp('('+terms.map(literal).join('|')+')','g');
 return String(value??'').split(pattern).map((part,i)=>
   i%2 ? '<strong>'+E(part)+'</strong>' : br(part)
 ).join('');
}
function member(m,i){
 const phone=String(m.phone??'').trim();
 const card=(detail=false)=>`<div class="student">${img(m.photo,m.name,'portrait')||'<div class="portrait"></div>'}<div><h2>${E(m.name)} ${m.role?`<small>(${E(m.role)})</small>`:''}</h2><h3>${E(m.degree)}</h3>
 ${m.education?`<strong>Education</strong><ul>${list(m.education)}</ul>`:''}
 ${m.interests?`<strong>Research interests</strong><p>${br(m.interests)}</p>`:''}
 ${m.email?`<p class="student-mail">${icon('mail')} ${email(m.email)}</p>`:''}${detail&&phone?`<p class="student-mail student-phone">${icon('phone')} ${tel(phone)}</p>`:''}</div></div>`;
 return `<article class="profile">${card()}<button class="more" data-open="student-${i}">View All</button></article><dialog id="student-${i}" class="details">${close}${card(true)}<section><h3>Research</h3><p>${detailText(m.research,m.researchHighlight)||'–'}</p><h3>Patent</h3><p>${detailText(m.patents,m.patentHighlight)||'–'}</p></section></dialog>`;
}
function members(d){
 const tabs=[['professor','Professor',professor(d)]];
 for(const [id,label] of [['phd','Ph.D.'],['ms','M.S.'],['undergraduate','Undergraduate']]){
  tabs.push([id,label,items(d.members).map((m,i)=>m.group===label?member(m,i):'').join('')]);
 }
 return `<div class="member-area">${tabset(tabs)}</div>`;
}
function publications(d){
 return tabset([['journals','Journals'],['patent','Patent'],['conference','Conference']].map(([id,label])=>{
  const entries=items(d[id]);
  return [id,label,entries.map((p,i)=>{
   const title=href(p.link)?`<a href="${href(p.link)}" target="_blank" rel="noopener noreferrer">${E(p.title)}</a>`:E(p.title);
   return `<p class="reference">${entries.length-i}. ${id==='journals'?`${emph(p.authors,['Kim, B.',p.highlight]).replaceAll('Kim, B.</strong>*','Kim, B.*</strong>')}, ${title} <em>${E(p.journal)}</em>`:`<strong>${title}</strong><br>${id==='patent'?detailText(p.details,p.highlight):br(p.details)}`}</p>`;
  }).join('')];
 }));
}
function research(d){
 return `<div class="topics">${items(d.research).map(r=>{
 const imgs=[r.image2,r.image3,r.image4].filter(Boolean);
 return `<article><div class="description"><h2>${E(r.title)}</h2><p>${br(r.description)}</p></div>${img(r.image1,r.title,'figure',true)}<div class="figures">${imgs.map(v=>img(v,r.title,'',true)).join('')}</div></article>`;
 }).join('')}</div>`;
}
// Reuse the existing first image. A cover changes only the thumbnail, never the photo order.
export function albumPhotos(entry){
 const paths=[entry.image,...(Array.isArray(entry.photos)?entry.photos:[])];
 const unique=new Map();
 for(const src of paths)if(src&&imageSrc(src))unique.set(src.replace(/^\//,''),src);
 return [...unique.values()];
}
// All framing values are optional and apply only to the album card.
export function thumbnail(row){
 const value=(v,fallback,min,max)=>{
  const n=Number(v);
  return v==null||String(v).trim()===''||!Number.isFinite(n)?fallback:Math.min(max,Math.max(min,n));
 };
 const raw=String(row.thumbRatio||'').trim();
 const original=raw==='원본'||raw.toLowerCase()==='auto';
 const pair=raw.match(/^([1-9]\d{0,3})\s*[:/]\s*([1-9]\d{0,3})$/);
 const r=pair?+pair[1]/+pair[2]:0;
 const ratio=original?'원본':r>=0.25&&r<=4?pair[1]+':'+pair[2]:'4:3';
 const fill=row.thumbFill===true;
 const zoom=value(row.thumbZoom,100,25,300);
 const x=value(row.thumbX,50,0,100), y=value(row.thumbY,50,0,100);
 // Only numbers and fixed keywords reach the inline CSS.
 const style='--thumb-ratio:'+(original?'auto':ratio.replace(':','/'))+
   ';--thumb-height:'+(original?'auto':'100%')+';--thumb-fit:'+(fill?'cover':'contain')+
   ';--thumb-scale:'+(zoom/100)+';--thumb-pos:'+x+'% '+y+'%';
 return {ratio,fill,zoom,x,y,style};
}
export function albums(data){
 const used=new Set();
 return items(data.gallery).map(entry=>{
  const title=String(entry.title||'').trim(), caption=String(entry.caption||'').trim();
  const match=title.match(/^(\d{4})[./-](\d\d?)[./-](\d\d?)(?:\s+|$)/);
  const date=match?match[0].trim():'';
  const override=String(entry.year||'').trim();
  const year=/^\d{4}$/.test(override)?override:title.match(/(?:^|\D)(\d{4})(?!\d)/)?.[1]||'other';
  const extra=title.slice(date.length).trim();
  const heading=caption||extra||title||'Gallery';
  const subtitle=[date,caption&&extra].filter(t=>t&&t!==heading).join(' · ');
  const base=(date||title).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-')
    .replace(/^-|-$/g,'').slice(0,48)||'event';
  let slug=base,n=2;
  while(used.has(slug))slug=base+'-'+n++;
  used.add(slug);
  const photos=albumPhotos(entry);
  const cover=entry.cover||photos[0];
  const filename='gallery-'+slug+'.html';
  const count=photos.length+' '+(photos.length===1?'photo':'photos');
  return {id:'album-'+slug,year,thumb:thumbnail(entry),filename,url:encodeURIComponent(filename),photos,cover,heading,subtitle,count};
 });
}
const arrow=left=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${left?'M20 12H4m7-7-7 7 7 7':'M4 12h16m-7-7 7 7-7 7'}"/></svg>`;
const stackIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="7" y="3" width="14" height="14" rx="2"/><path d="M3 7v12a2 2 0 0 0 2 2h12"/></svg>';
function gallery(d){
 const entries=albums(d);
 if(!entries.length)return '<p class="empty">No albums yet.</p>';
 const years=[...new Set(entries.map(a=>a.year))].sort((a,b)=>(Number(b)||0)-(Number(a)||0));
 const tabs=['all',...years].map((year,i)=>
   `<button role="tab" id="tab-${year}" aria-selected="${!i}" aria-controls="album-list" data-year="${year}" tabindex="${i?-1:0}">${year==='all'?'All':year==='other'?'Other':year}</button>`
 ).join('');
 return `<div class="gallery-area frame">
 <div class="tabs" role="tablist" aria-label="Gallery year" hidden>${tabs}</div>
 <div class="gallery-grid" role="tabpanel" id="album-list" aria-labelledby="tab-all">${entries.map((a,i)=>`
 <a class="album-card" id="${a.id}" href="${a.url}" data-year="${a.year}" data-album="${i}">
   <div class="album-art" style="${a.thumb.style}">${img(a.cover,'','',i>5)}${a.photos.length>1?`<span class="album-count" aria-label="${a.count}">${stackIcon}${a.photos.length}</span>`:''}</div>
   <div class="album-info"><div>${a.subtitle?`<p>${E(a.subtitle)}</p>`:''}<h2>${E(a.heading)}</h2></div>${arrow(false)}</div>
 </a>`).join('')}</div></div>`;
}
function albumDetail(d,index){
 const entries=albums(d), a=entries[index];
 if(!a)return gallery(d);
 const back=`<a class="album-back" href="gallery.html#${encodeURIComponent(a.id)}" data-album="list">${arrow(true)} Back to Gallery</a>`;
 const adjacent=(i,label,filtered=false)=>entries[i]?`<a href="${entries[i].url}${filtered?'?tab='+a.year:''}" data-album="${i}"><span>${label}</span><strong>${E(entries[i].heading)}</strong></a>`:'<span></span>';
 const siblings=entries.map((e,i)=>e.year===a.year?i:-1).filter(i=>i!==-1);
 const j=siblings.indexOf(index);
 return `<article class="album-page" data-year="${a.year}">
 <div class="album-top">${back}<span>${a.count}</span></div>
 <header><h1>${E(a.heading)}</h1>${a.subtitle?`<p>${E(a.subtitle)}</p>`:''}</header>
 <div class="album-stream">${a.photos.map((src,i)=>`
  <button type="button" data-slide="${i}" aria-label="Enlarge photo ${i+1} of ${a.photos.length}">${img(src,a.heading+' · '+(i+1)+' / '+a.photos.length,'',i>0)}</button>`).join('')}</div>
 <nav class="album-links" aria-label="Other albums">${adjacent(index-1,'Previous album')}${back}${adjacent(index+1,'Next album')}</nav>
 <nav class="album-links" data-filtered hidden aria-label="Albums in this year">${adjacent(siblings[j-1],'Previous album',true)}${back}${adjacent(siblings[j+1],'Next album',true)}</nav>
 </article>
 <dialog id="viewer" aria-label="Enlarged photo">${close}<div><button data-dir="-1" aria-label="Previous photo">‹</button><img alt=""><button data-dir="1" aria-label="Next photo">›</button></div><p aria-live="polite"></p></dialog>`;
}
function contact({contact:c}){
 const q=encodeURIComponent(c.map||c.address);
 return `<div class="city frame">${img(c.image)}</div><section class="contact-box"><h1>Contact Us</h1>
 <iframe loading="lazy" title="University of Ulsan • Building 7" src="https://www.google.com/maps?q=${q}&amp;z=16&amp;hl=ko&amp;output=embed" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
 <div class="addresses"><p><strong>Address</strong> : <a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&amp;query=${q}">${E(c.address)}</a></p><p><strong>Mail</strong> : ${email(c.email)}</p><p><strong>Phone</strong> : ${tel(c.phone)}</p></div>${img(c.logo,'Q-SPARK','small-logo')}</section>`;
}
export function body(key,d,albumIndex=null){
 if(key==='gallery' && albumIndex!=null)
  return `${header(key,d.contact)}<main>${albumDetail(d,albumIndex)}</main>${footer(d.contact,d.recruit,key)}`;
 const hero=key==='home'||key==='contact'?'':`<div class="cover frame">${img(d.contact[key+'Cover'])}<h1>${routes[key]}</h1></div>`;
 return `${header(key,d.contact)}<main>${hero}${({home,members,research,publications,gallery,contact})[key](d)}</main>${footer(d.contact,d.recruit,key)}`;
}

