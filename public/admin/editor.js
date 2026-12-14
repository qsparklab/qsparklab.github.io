import {schema} from './schema.mjs';
import {body,escape as E} from './view.mjs';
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
 $('aside').hidden=$('#new').hidden=!many();
 $('#save').textContent=dirty.has(name)?'초안 저장 *':'초안 저장';
 showRows(); showForm();
}
function showRows(){
 if(!many())return;
 const filter=$('#find').value.trim().toLocaleLowerCase();
 $('#entries').innerHTML=rows().map((r,i)=>{
  const title=r.name||r.title||'새 항목';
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
function showForm(){
 const form=$('#form'),tools=$('#tools'),r=rows()[idx];
 form.replaceChildren();tools.replaceChildren();
 if(!r){form.innerHTML='<p>‘항목 추가’를 눌러 첫 글을 작성하세요.</p>';return}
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
  const k=f.name,value=r[k]??'';
  const group=document.createElement('div'),lb=document.createElement('label');
  lb.htmlFor='edit-'+k;lb.textContent=f.label+(f.required?' *':'');group.append(lb);
  const input=document.createElement(f.type==='text'?'textarea':f.type==='select'?'select':'input');
  input.name=k;input.id='edit-'+k;
  input.required=!!f.required;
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
    if(image.size>12000000||!['image/png','image/jpeg','image/webp','image/gif'].includes(image.type)){message('12MB 이하의 JPG, PNG, GIF, WebP 사진을 선택하세요.');input.value='';return}
    try{
     const pic=await createImageBitmap(image), scale=Math.min(1,1600/Math.max(pic.width,pic.height));
     const canvas=document.createElement('canvas');canvas.width=Math.round(pic.width*scale);canvas.height=Math.round(pic.height*scale);
     canvas.getContext('2d').drawImage(pic,0,0,canvas.width,canvas.height);pic.close();
     r[k]=canvas.toDataURL('image/webp',.87);dirtyNow();showForm();
    }catch{message('사진을 열 수 없어요. 다른 파일을 선택하세요.')}
   };
  }else{
   if(k==='email')input.type='email';
   input.value=value;
   group.append(input);
  }
  if(f.description){const desc=document.createElement('small');desc.textContent=f.description;lb.append(desc)}
  if(f.type!=='image')input.oninput=()=>{r[k]=f.type==='boolean'?input.checked:input.value;dirtyNow();if(k==='name'||k==='title')showRows()};
  form.append(group);
 }
}
$('#form').onsubmit=e=>{e.preventDefault();$('#save').click()};
$('#new').onclick=()=>{
 const r={};for(const f of fields())r[f.name]=f.type==='select'?f.options.values[0]:'';
 rows().unshift(r);idx=0;$('#find').value='';dirtyNow();render();$('#entries').scrollTop=0;$('#form input, #form textarea')?.focus();
};
$('#save').onclick=()=>{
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
 const key=map[name];
 const tab=({members:({'Ph.D.':'phd','M.S.':'ms','Undergraduate':'undergraduate'})[rows()[idx]?.group],journals:'journals',patent:'patent',conference:'conference'})[name];
 const cmd=(tab?`document.getElementById("tab-${tab}").click();`:'')+(name==='recruit'&&draft.recruit.enabled?'document.getElementById("recruitment").showModal();':'')+(name==='news'?'window.addEventListener("load",()=>document.querySelector(".news").scrollIntoView());':'');
 const base=E(new URL('../',location.href).href);
 $('iframe').srcdoc=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="${base}"><link rel="stylesheet" href="style.css"></head><body class="${key}" data-draft>${body(key,draft)}<script src="site.js"></script><script>${cmd}</script></body></html>`;
 $('#preview').showModal();
};
const download=(blob,filename)=>{
 const obj=URL.createObjectURL(blob),a=document.createElement('a');a.href=obj;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(obj),2400);
};
$('#export').onclick=async()=>{
 if(!$('#form').reportValidity())return;
 for(const [i,row] of rows().entries()){
  const err=fields().find(f=>f.required&&!String(row[f.name]??'').trim());
  if(err){idx=i;render();message(err.label+' 항목을 입력하세요.');return}
 }
 const data=clone(draft[name]), entries=many()?data.items:[data],updated=[];
 const stamp=Date.now();
 for(const [i,row] of entries.entries())for(const f of files()){
  const v=row[f.name];
  if(v?.startsWith('data:')){
   const url='/media/'+name+'-'+stamp+'-'+i+'-'+f.name+(v.startsWith('data:image/png')?'.png':'.webp');
   const bytes=Uint8Array.from(atob(v.split(',')[1]),c=>c.charCodeAt(0));
   updated.push(['public'+url,bytes]);row[f.name]=url;
  }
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
