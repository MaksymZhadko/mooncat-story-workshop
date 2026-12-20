(()=>{
  if(location.protocol==="file:"&&document.getElementById("portable-save"))document.body.classList.add("mc-offline");
  const menu=document.getElementById('mc-menu'), panel=document.getElementById('mc-panel');
  const small=matchMedia('(max-width: 980px)');
  function toggle(open){
    menu.hidden=!small.matches;
    panel.hidden=small.matches&&!open;
    menu.setAttribute('aria-expanded',String(!panel.hidden));
    menu.textContent=open?'× Close menu':'☰ Sections'+(panel.querySelector('#save')?' & saves':'');
  }
  menu.onclick=()=>toggle(panel.hidden);
  small.addEventListener('change',()=>toggle(false));
  panel.addEventListener('click',e=>{
    if(!small.matches||!e.composedPath().some(n=>n.tagName==='NAV')||!e.target.closest('button'))return;
    toggle(false);
    menu.focus({preventScroll:true});
    window.scrollTo(0,0);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&small.matches&&!panel.hidden&&!document.querySelector('dialog[open]')){
      toggle(false); menu.focus();
    }
  });
  toggle(false);
})();
