(() => {
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const menu=$('.menu');
  menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true');
  document.addEventListener('click',e=>{if(!e.target.closest('.mast'))menu.setAttribute('aria-expanded','false')});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.setAttribute('aria-expanded','false')});
  const tabs=all('[role=tab]');
  const grid=$('#album-list'), cards=all('.album-card');
  function choose(tab,save=true){
    tabs.forEach(button=>{
      const on=button===tab;
      button.setAttribute('aria-selected',String(on));
      button.tabIndex=on?0:-1;
      if(!grid)document.getElementById(button.getAttribute('aria-controls')).hidden=!on;
    });
    const key=tab.dataset.year||tab.getAttribute('aria-controls');
    if(grid){
      grid.setAttribute('aria-labelledby',tab.id);
      for(const card of cards){
        card.hidden=key!=='all'&&card.dataset.year!==key;
        card.setAttribute('href',card.getAttribute('href').split('?')[0]+(key==='all'?'':'?tab='+key));
      }
    }
    if(save&&window.self===window.top){
      const url=new URL(location.href);
      if(key==='all')url.searchParams.delete('tab');else url.searchParams.set('tab',key);
      if(grid)url.hash='';
      history.replaceState(null,'',url);
    }
  }
  tabs.forEach((t,i)=>{
    t.onclick=()=>choose(t);
    t.onkeydown=e=>{
      const to={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
      if(to!==undefined){e.preventDefault();choose(tabs[to]);tabs[to].focus()}
    };
  });
  const query=new URLSearchParams(location.search);
  const active=document.body.dataset.galleryTab||query.get('tab');
  if(grid)$('.gallery-area .tabs').hidden=false;
  const selected=tabs.find(t=>(t.dataset.year||t.getAttribute('aria-controls'))===active);
  if(selected)choose(selected,false);
  const article=$('.album-page');
  if(article && active===article.dataset.year){
    $('.album-links:not([data-filtered])').hidden=true;
    $('.album-links[data-filtered]').hidden=false;
    all('.album-back').forEach(link=>link.setAttribute('href','gallery.html?tab='+active+link.hash));
  }
  function openPopup(dialog){
    if(!dialog||dialog.open||document.querySelector('dialog[open]'))return;
    dialog.showModal();dialog.scrollTop=0;
  }
  all('[data-open]').forEach(b=>b.onclick=()=>openPopup(document.getElementById(b.dataset.open)));
  all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  all('dialog').forEach(d=>d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  }));
  const notice=$('#recruitment');
  if(notice&&document.body.classList.contains('home')&&!document.body.hasAttribute('data-draft')){
    const flag='qspark:notice:'+notice.textContent;
    let shown=false;
    try{shown=!!sessionStorage.getItem(flag)}catch{}
    if(!shown)setTimeout(()=>{
      if(document.visibilityState==='visible'&&scrollY<110&&!document.querySelector('dialog[open]')&&menu.getAttribute('aria-expanded')!=='true'){
        openPopup(notice);try{sessionStorage.setItem(flag,'seen')}catch{}
      }
    },2600);
  }
  const photos=all('[data-slide]'), viewer=$('#viewer');
  let index=0;
  function slide(i){
    index=(i+photos.length)%photos.length;
    const current=photos[index].querySelector('img');
    const big=viewer.querySelector('img');
    big.src=current.src;big.alt=current.alt;
    viewer.querySelector('p').textContent=current.alt;
  }
  if(viewer&&photos.length){
    photos.forEach((b,i)=>b.onclick=()=>{slide(i);openPopup(viewer)});
    if(photos.length===1)viewer.classList.add('single');
    all('[data-dir]').forEach(b=>b.onclick=()=>slide(index+Number(b.dataset.dir)));
    viewer.onkeydown=e=>{if(e.key==='ArrowLeft')slide(index-1);if(e.key==='ArrowRight')slide(index+1)};
    let startX=0;
    viewer.ontouchstart=e=>startX=e.changedTouches[0].clientX;
    viewer.ontouchend=e=>{const diff=startX-e.changedTouches[0].clientX;if(Math.abs(diff)>55)slide(index+Math.sign(diff))};
  }
})();
