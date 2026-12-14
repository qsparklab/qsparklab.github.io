(() => {
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const menu=$('.menu');
  menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true');
  document.addEventListener('click',e=>{if(!e.target.closest('.mast'))menu.setAttribute('aria-expanded','false')});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.setAttribute('aria-expanded','false')});
  const tabs=all('[role=tab]');
  function choose(tab,save=true){
    tabs.forEach(button=>{
      const on=button===tab;
      button.setAttribute('aria-selected',String(on));
      button.tabIndex=on?0:-1;
      document.getElementById(button.getAttribute('aria-controls')).hidden=!on;
    });
    if(save&&window.self===window.top)history.replaceState(null,'','?tab='+tab.getAttribute('aria-controls'));
  }
  tabs.forEach((t,i)=>{
    t.onclick=()=>choose(t);
    t.onkeydown=e=>{
      const to={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
      if(to!==undefined){e.preventDefault();choose(tabs[to]);tabs[to].focus()}
    };
  });
  const query=new URLSearchParams(location.search);
  const selected=tabs.find(t=>t.getAttribute('aria-controls')===query.get('tab'));
  if(selected)choose(selected,false);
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
    viewer.querySelector('p').textContent=[photos[index].querySelector('strong').textContent,current.alt].filter((v,i,a)=>v&&a.indexOf(v)===i).join('  ·  ')+'   ('+(index+1)+' / '+photos.length+')';
  }
  if(viewer){
    photos.forEach((b,i)=>b.onclick=()=>{slide(i);openPopup(viewer)});
    all('[data-dir]').forEach(b=>b.onclick=()=>slide(index+Number(b.dataset.dir)));
    viewer.onkeydown=e=>{if(e.key==='ArrowLeft')slide(index-1);if(e.key==='ArrowRight')slide(index+1)};
    let startX=0;
    viewer.ontouchstart=e=>startX=e.changedTouches[0].clientX;
    viewer.ontouchend=e=>{const diff=startX-e.changedTouches[0].clientX;if(Math.abs(diff)>55)slide(index+Math.sign(diff))};
  }
})();
