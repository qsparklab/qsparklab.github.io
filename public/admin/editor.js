import {schema} from './schema.mjs';
import {body,albumPhotos,thumbnail,escape as E} from './view.mjs';
const $=s=>document.querySelector(s);
const clone=o=>structuredClone(o);
const {data:initial,repo}=await fetch('data.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('data.json');return r.json()});
const draft=clone(initial), sections=schema.content, cacheKey='qspark-v1:'+location.pathname+':';
const map={home:'home',news:'home',recruit:'home',members:'members',professor:'members',research:'research',journals:'publications',patent:'publications',conference:'publications',gallery:'gallery',contact:'contact'};
let file=sections[0],name=file.name,idx=0,dirty=new Set(),timer;
const many=()=>!!file.fields[0].list;
const rows=()=>many()?(draft[name].items??=[]):[draft[name]];
const fields=()=>many()?file.fields[0].fields:file.fields;
const files=()=>fields().filter(f=>f.type==='image');
const message=t=>{clearTimeout(timer);$('#feedback').textContent=t;timer=setTimeout(()=>$('#feedback').textContent='',3500)};
if(initial.contact.logo) $('.logo img').src = '../'+initial.contact.logo.replace(/^\//,'');
if(!repo){$('#status').textContent='비공개 미리보기 · 개인 초안';$('#hint').textContent='이곳에서 테스트한 변경은 현재 브라우저에만 저장돼요. GitHub와 Pages CMS를 연결하면 팀 편집과 게시가 가능해요.'}
for(const s of sections){
 try{
  const previous=JSON.parse(localStorage.getItem(cacheKey+s.name));
  if(previous&&previous.base===JSON.stringify(initial[s.name]))draft[s.name]=previous.value;
 }catch{}
}
function dirtyNow(){dirty.add(name);$('#save').textContent='초안 저장 *'}
function nav(){
 $('#nav').innerHTML='<h2>콘텐츠</h2>'+sections.map((f,i)=>`<button aria-current="${f.name===name}" data-idx="${i}">${f.label}${f.fields[0].list?'<small>'+(draft[f.name].items?.length||0)+'</small>':''}</button>`).join('');
 document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{file=sections[+b.dataset.idx];name=file.name;idx=0;$('#find').value='';render()});
}
function render(){
 nav(); $('#title').textContent=file.label;
 $('#new').textContent='＋ Add item · 맨 위에 추가';
 $('aside').hidden=$('#new').hidden=!many();
 $('#save').textContent=dirty.has(name)?'초안 저장 *':'초안 저장';
 showRows(); showForm();
}
function showRows(){
 if(!many())return;
 const filter=$('#find').value.trim().toLocaleLowerCase();
 $('#entries').innerHTML=rows().map((r,i)=>{
  const title='Item '+(i+1)+' · '+(name==='gallery'?[r.title||'새 행사',r.caption].filter(Boolean).join(' '):r.name||r.title||'새 항목');
  const text=Object.values(r).filter(x=>typeof x==='string'&&!x.startsWith('data:')).join(' ').toLocaleLowerCase();
  return text.includes(filter)?`<button data-i="${i}" aria-current="${i===idx}"><span>${E(title)}</span></button>`:'';
 }).join('')||'<p>표시할 항목이 없습니다.</p>';
 document.querySelectorAll('#entries button').forEach(b=>b.onclick=()=>{idx=Number(b.dataset.i);showRows();showForm()});
}
$('#find').oninput=showRows;
function shownImage(value){
 if(/^data:image\/(jpeg|webp|gif|png);base64,/.test(value))return value;
 return /^\/?media\//.test(value)&&!value.includes('..')?'../'+value.replace(/^\//,''):'';
}
const photoTypes=['image/png','image/jpeg','image/webp','image/gif'];
async function resizePhoto(image){
 if(image.size>12000000||!photoTypes.includes(image.type))throw Error('12MB 이하의 JPG, PNG, GIF, WebP 사진을 선택하세요.');
 let pic;
 try{
  pic=await createImageBitmap(image);
  const scale=Math.min(1,1600/Math.max(pic.width,pic.height));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(pic.width*scale));
  canvas.height=Math.max(1,Math.round(pic.height*scale));
  canvas.getContext('2d').drawImage(pic,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/webp',.87);
 }catch{throw Error('사진을 열 수 없어요. 다른 파일을 선택하세요.')}
 finally{pic?.close()}
}
// Render the same framing rules as the public list. This does not change image files.
function frameControls(host,row,changed){
 const box=document.createElement('section');
 box.className='thumb-control';
 box.innerHTML=`<div class="thumb-heading"><strong>목록 미리보기</strong><button type="button" class="thumb-reset">기본값 복원</button></div>
 <div class="thumb-edit">
  <div class="thumb-stage"><div class="album-art"><img alt="대표 사진 미리보기" draggable="false"></div></div>
  <div class="thumb-options">
   <label>미리보기 비율<input type="text" name="thumbRatio" placeholder="4:3" autocomplete="off"></label>
   <div class="thumb-presets">${['원본','4:3','3:4','1:1','16:9','4:5','9:16'].map(v=>'<button type="button">'+v+'</button>').join('')}</div>
   <label class="thumb-check"><input name="thumbFill" type="checkbox">틀 가득 채우기</label>
   ${[['Zoom','배율',25,300],['X','가로 위치',0,100],['Y','세로 위치',0,100]].map(([key,label,min,max])=>
    `<label class="thumb-slider">${label}<input type="range" name="thumb${key}" min="${min}" max="${max}" step="1"><output></output></label>`
   ).join('')}
   <p class="thumb-note" role="status"></p>
  </div>
 </div>`;
 host.append(box);
 const art=box.querySelector('.album-art'),picture=art.querySelector('img');
 const ratio=box.querySelector('[name=thumbRatio]'),fill=box.querySelector('[name=thumbFill]');
 const sliders=[...box.querySelectorAll('[type=range]')],buttons=[...box.querySelectorAll('.thumb-presets button')];
 const note=box.querySelector('.thumb-note');
 function paint(){
  const t=thumbnail(row);
  const wh=t.ratio==='원본'?picture.naturalWidth/picture.naturalHeight:t.ratio.split(':').reduce((w,h)=>w/h);
  const limit=Number.isFinite(wh)&&wh>0?Math.round(340*wh):340;
  art.setAttribute('style',t.style+';max-width:'+limit+'px');
  fill.checked=t.fill;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===t.ratio)));
  sliders.forEach((s,i)=>{
   s.value=[t.zoom,t.x,t.y][i];
   s.nextElementSibling.textContent=s.value+'%';
  });
  const raw=String(row.thumbRatio||'').replace(/\s+/g,'').replace('/',':');
  const invalid=raw&&raw!==t.ratio&&raw.toLowerCase()!=='auto';
  note.textContent=invalid?'비율을 확인하세요. 1:4~4:1 범위로 입력하면 됩니다. 현재 4:3으로 표시합니다.':
   '잘리거나 여백이 있는 방향으로 사진을 끌어 위치를 조절하세요. 상세 사진은 바뀌지 않습니다.';
 }
 function show(src){
  const path=src?shownImage(src):'';
  box.hidden=!path;
  if(path&&picture.getAttribute('src')!==path)picture.src=path;
  ratio.value=row.thumbRatio||'4:3';
  paint();
 }
 picture.onload=paint;
 function update(){paint();changed()}
 ratio.oninput=()=>{row.thumbRatio=ratio.value.trim();update()};
 buttons.forEach(b=>b.onclick=()=>{ratio.value=row.thumbRatio=b.textContent;update()});
 fill.onchange=()=>{row.thumbFill=fill.checked;update()};
 sliders.forEach(s=>s.oninput=()=>{row[s.name]=Number(s.value);update()});
 box.querySelector('.thumb-reset').onclick=()=>{
  for(const k of ['thumbRatio','thumbFill','thumbZoom','thumbX','thumbY'])delete row[k];
  ratio.value='4:3';update();
 };
 let drag=null;
 art.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||!picture.naturalWidth)return;
  const t=thumbnail(row),w=art.clientWidth,h=art.clientHeight;
  const factor=(t.fill?Math.max:Math.min)(w/picture.naturalWidth,h/picture.naturalHeight)*t.zoom/100;
  drag={id:e.pointerId,px:e.clientX,py:e.clientY,x:t.x,y:t.y,dx:w-picture.naturalWidth*factor,dy:h-picture.naturalHeight*factor};
  art.setPointerCapture(e.pointerId);
 };
 art.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const pos=v=>Math.max(0,Math.min(100,Math.round(v)));
  if(Math.abs(drag.dx)>1)row.thumbX=pos(drag.x+100*(e.clientX-drag.px)/drag.dx);
  if(Math.abs(drag.dy)>1)row.thumbY=pos(drag.y+100*(e.clientY-drag.py)/drag.dy);
  update();
 };
 art.onlostpointercapture=()=>{drag=null};
 return show;
}
// The first picture remains in "image" so previously saved albums need no migration.
function photoEditor(row,form){
 const group=document.createElement('div');
 group.className='album-editor';
 group.innerHTML='<label for="album-files">행사 사진 *<small>여러 장을 한 번에 선택하세요. 위에서부터 본문에 표시되며 대표 사진은 목록에 사용됩니다.</small></label><input id="album-files" type="file" multiple><p role="status"></p><div class="photo-list"></div>';
 form.append(group);
 const input=group.querySelector('input'),list=group.querySelector('.photo-list'),status=group.querySelector('p');
 const photos=albumPhotos(row);
 const frameCover=frameControls(group,row,dirtyNow);
 input.accept=photoTypes.join(',');
 function save(){
  row.image=photos[0]||'';
  row.photos=photos.slice(1);
  if(!photos.length)row.cover='';
  dirtyNow();draw();
 }
 function draw(){
  input.required=!photos.length;
  list.replaceChildren();
  const cover=row.cover||photos[0];
  frameCover(cover);
  const outside=cover&&!photos.includes(cover);
  for(const [i,path] of (outside?[...photos,cover]:photos).entries()){
   const external=i===photos.length;
   const item=document.createElement('div');
   item.className='photo-row';
   const picture=new Image();
   picture.src=shownImage(path);
   picture.alt=external?'목록 전용 대표 사진':'본문 사진 '+(i+1);
   const label=document.createElement('label'),radio=document.createElement('input');
   radio.type='radio';radio.name='album-cover';radio.checked=path===cover;
   label.append(radio,external?'목록 전용':(i+1)+'번 대표 사진');
   radio.onchange=()=>{row.cover=path;save();list.querySelector('input:checked')?.focus()};
   item.append(picture,label);
   const action=(text,handler,disabled=false)=>{
    const b=document.createElement('button');
    b.type='button';b.disabled=disabled;b.textContent=text;
    b.setAttribute('aria-label',picture.alt+' '+text);
    b.onclick=handler;item.append(b);
   };
   if(!external){
    const move=step=>{
     [photos[i],photos[i+step]]=[photos[i+step],photos[i]];
     save();
     list.children[i+step].querySelector('input').focus();
    };
    action('위로',()=>move(-1),i===0);
    action('아래로',()=>move(1),i===photos.length-1);
   }
   action('빼기',()=>{
    if(!external)photos.splice(i,1);
    if(row.cover===path)row.cover='';
    save();
   });
   list.append(item);
  }
 }
 input.onchange=async()=>{
  const picked=[...input.files];if(!picked.length)return;
  input.value='';input.disabled=true;
  const additions=new Set(),errors=[];
  for(const [i,image] of picked.entries()){
   status.textContent='사진 준비 중 '+(i+1)+' / '+picked.length;
   try{const data=await resizePhoto(image);if(!photos.includes(data))additions.add(data)}
   catch(e){errors.push(image.name+' — '+e.message)}
  }
  if(!group.isConnected)return;
  input.disabled=false;
  if(additions.size){photos.push(...additions);save()}
  status.textContent=[additions.size+'장 추가',...errors].join(' · ');
 };
 draw();
}
function showForm(){
 const form=$('#form'),tools=$('#tools'),r=rows()[idx];
 form.replaceChildren();tools.replaceChildren();
 if(!r){form.innerHTML='<p>‘Add item’을 눌러 첫 글을 작성하세요.</p>';return}
 if(many()){
  tools.innerHTML=`<strong>${idx+1} / ${rows().length}</strong><button id="up" ${idx===0?'disabled':''}>위로</button><button id="down" ${idx===rows().length-1?'disabled':''}>아래로</button><button id="remove">삭제</button>`;
  const move=step=>{let a=rows();[a[idx],a[idx+step]]=[a[idx+step],a[idx]];idx+=step;dirtyNow();render()};
  $('#up').onclick=()=>move(-1);$('#down').onclick=()=>move(1);
  $('#remove').onclick=()=>{
   if(!confirm('선택한 항목을 개인 초안에서 삭제할까요?'))return;
   rows().splice(idx,1);idx=Math.max(0,Math.min(rows().length-1,idx));dirtyNow();render();
  };
 }
 for(const f of fields()){
  if(name==='gallery'&&f.name.startsWith('thumb'))continue;
  if(name==='gallery'&&f.type==='image'){
   if(f.name==='image')photoEditor(r,form);
   continue;
  }
  const k=f.name,value=r[k]??'';
  const group=document.createElement('div'),lb=document.createElement('label');
  lb.htmlFor='edit-'+k;lb.textContent=f.label+(f.required?' *':'');group.append(lb);
  const input=document.createElement(f.type==='text'?'textarea':f.type==='select'?'select':'input');
  input.name=k;input.id='edit-'+k;
  input.required=!!f.required;
  if(f.pattern){input.pattern=f.pattern;input.title=f.description||f.label}
  if(f.type==='select')for(const entry of f.options.values)input.add(new Option(entry,entry));
  if(f.type==='text')input.rows=Math.min(15,Math.max(3,Math.ceil(value.length/68)+1));
  if(f.type==='boolean'){input.type='checkbox';input.checked=!!value;lb.append(input)}
  else if(f.type==='image'){
   input.type='file';input.accept='image/png,image/jpeg,image/webp,image/gif';input.required=!!f.required&&!value;
   const area=document.createElement('div');area.className='picture';
   if(shownImage(value)){
    const pic=new Image();pic.src=shownImage(value);pic.alt=f.label;area.append(pic);
    if(!f.required){const del=document.createElement('button');del.type='button';del.textContent='사진 빼기';del.onclick=()=>{r[k]='';dirtyNow();showForm()};area.append(del)}
   }
   group.append(area,input);
   input.onchange=async()=>{
    const image=input.files[0];if(!image)return;
    try{
     const data=await resizePhoto(image);
     if(!group.isConnected)return;
     r[k]=data;dirtyNow();showForm();
    }catch(e){message(e.message);input.value=''}
   };
  }else{
   if(k==='email')input.type='email';
   input.value=value;
   group.append(input);
  }
  if(f.description){const desc=document.createElement('small');desc.textContent=f.description;lb.append(desc)}
  if(f.type!=='image')input.oninput=()=>{r[k]=f.type==='boolean'?input.checked:input.value;dirtyNow();if(k==='name'||k==='title'||k==='caption')showRows()};
  form.append(group);
 }
}
$('#form').onsubmit=e=>{e.preventDefault();$('#save').click()};
$('#new').onclick=()=>{
 const r={};for(const f of fields())if(!f.name.startsWith('thumb'))r[f.name]=f.options?.multiple?[]:f.type==='select'?f.options.values[0]:'';
 rows().unshift(r);idx=0;$('#find').value='';dirtyNow();render();$('#entries').scrollTop=0;$('#form input, #form textarea')?.focus();
};
function busy(){
 if(!$('#album-files')?.disabled)return false;
 message('사진을 준비하고 있어요. 완료 후 다시 시도하세요.');return true;
}
$('#save').onclick=()=>{
 if(busy())return;
 try{
  localStorage.setItem(cacheKey+name,JSON.stringify({value:draft[name],base:JSON.stringify(initial[name])}));
  dirty.delete(name);$('#save').textContent='초안 저장';message(file.label+' 초안을 이 브라우저에 저장했어요.');
 }catch{message('브라우저 저장 공간이 부족하거나 비활성화됐어요. 수정 파일을 내려받으세요.')}
};
$('#reset').onclick=()=>{
 if(!confirm(file.label+'의 개인 초안을 지우고 게시된 내용으로 돌아갈까요?'))return;
 try{localStorage.removeItem(cacheKey+name)}catch{}
 dirty.delete(name);draft[name]=clone(initial[name]);idx=0;$('#find').value='';render();message('해당 메뉴를 초기화했어요.');
};
$('#help').onclick=()=>$('#guide').showModal();
document.querySelectorAll('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
$('#mobile').onclick=()=>{$('#mobile').textContent=$('iframe').classList.toggle('mobile')?'PC 보기':'모바일 보기'};
$('#show').onclick=()=>{
 if(busy())return;
 const key=map[name];
 const tab=({members:({'Ph.D.':'phd','M.S.':'ms','Undergraduate':'undergraduate'})[rows()[idx]?.group],journals:'journals',patent:'patent',conference:'conference'})[name];
 const cmd=(tab?`document.getElementById("tab-${tab}").click();`:'')+(name==='recruit'&&draft.recruit.enabled?'document.getElementById("recruitment").showModal();':'')+(name==='news'?'window.addEventListener("load",()=>document.querySelector(".news").scrollIntoView());':'');
 const base=E(new URL('../',location.href).href);
 const frame=$('iframe');
 function preview(album=null,year='all',anchor=''){
  frame.onload=()=>{
   const doc=frame.contentDocument;
   if(key!=='gallery'||!doc)return;
   doc.querySelectorAll('[data-album]').forEach(link=>link.onclick=e=>{
    e.preventDefault();
    const next=link.dataset.album;
    const selected=doc.querySelector('[role=tab][aria-selected=true]')?.dataset.year||year;
    preview(next==='list'?null:Number(next),selected,next==='list'?decodeURIComponent(link.hash.slice(1)):'');
   });
   if(anchor)doc.getElementById(anchor)?.scrollIntoView({block:'center'});
  };
  frame.srcdoc=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="${base}"><link rel="stylesheet" href="style.css"></head><body class="${key}" data-draft data-gallery-tab="${key==='gallery'?E(year):''}">${body(key,draft,album)}<script src="site.js"></script><script>${cmd}</script></body></html>`;
 }
 preview();
 $('#preview').showModal();
};
const download=(blob,filename)=>{
 const obj=URL.createObjectURL(blob),a=document.createElement('a');a.href=obj;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(obj),2400);
};
$('#export').onclick=async()=>{
 if(busy()||!$('#form').reportValidity())return;
 for(const [i,row] of rows().entries()){
  const err=fields().find(f=>f.required&&!String(row[f.name]??'').trim() || (f.pattern&&row[f.name]&&!new RegExp(f.pattern).test(row[f.name])));
  if(err){idx=i;render();message(err.label+' 항목을 입력하세요.');return}
 }
 const data=clone(draft[name]), entries=many()?data.items:[data],updated=[];
 const stamp=Date.now(),images=new Map();
 function exportImage(v){
  if(!v?.startsWith('data:'))return v;
  if(images.has(v))return images.get(v);
  const url='/media/'+name+'-'+stamp+'-'+images.size+(v.startsWith('data:image/png')?'.png':'.webp');
  const bytes=Uint8Array.from(atob(v.split(',')[1]),c=>c.charCodeAt(0));
  updated.push(['public'+url,bytes]);images.set(v,url);return url;
 }
 for(const row of entries)for(const f of files()){
  const v=row[f.name];
  if(v)row[f.name]=Array.isArray(v)?v.map(exportImage):exportImage(v);
 }
 const json=JSON.stringify(data,null,2)+'\n';
 if(!updated.length)download(new Blob([json],{type:'application/json'}),name+'.json');
 else{
  const {archive}=await import('./zip.js');
  download(archive([[file.path,new TextEncoder().encode(json)],...updated]),name+'-updates.zip');
 }
 message('수정 파일을 준비했어요. 홈페이지에는 아직 게시되지 않았어요.');
};
window.addEventListener('beforeunload',e=>{if(dirty.size){e.preventDefault();e.returnValue=''}});
render();
