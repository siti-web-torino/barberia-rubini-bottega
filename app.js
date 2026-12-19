(()=>{
 const $=(s,el=document)=>el.querySelector(s), all=(s,el=document)=>Array.from(el.querySelectorAll(s))
 const body=document.body, mast=$('.mast'), menu=$('#menu'), trigger=$('.toggle')
 const noMotion=matchMedia('(prefers-reduced-motion: reduce)')
 function measure(){
   document.documentElement.style.scrollPaddingTop=mast.offsetHeight+'px'
   if(innerWidth>1000&&!menu.hidden) closeMenu()
 }
 function toggleMenu(open){
   menu.hidden=!open
   trigger.setAttribute('aria-expanded',open)
   trigger.setAttribute('aria-label',open?'Chiudi menu':'Apri menu')
   body.style.overflow=open?'hidden':''
   $('main').inert=$('footer').inert=open
 }
 function closeMenu(){toggleMenu(false)}
 trigger.onclick=()=>toggleMenu(menu.hidden)
 ;[menu,mast].forEach(box=>box.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()}))
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();trigger.focus()}})
 window.addEventListener('resize',measure)
 measure()
 function swipe(el,move){
  let x,y
  el.addEventListener('touchstart',ev=>{x=ev.touches[0].clientX;y=ev.touches[0].clientY},{passive:true})
  el.addEventListener('touchend',ev=>{
   const dx=x-ev.changedTouches[0].clientX,dy=y-ev.changedTouches[0].clientY
   if(Math.abs(dx)>50&&Math.abs(dx)>1.3*Math.abs(dy))move(Math.sign(dx))
  },{passive:true})
 }
 const arrows=(el,move)=>all('[data-dir]',el).forEach(btn=>btn.onclick=()=>move(+btn.dataset.dir))
 const reel=$('.reel'), films=all('.film',reel)
 let current=0
 function change(delta){
  current=(current+delta+films.length)%films.length
  films.forEach((f,i)=>{
   f.classList.toggle('current',i===current)
   f.setAttribute('aria-hidden',i!==current)
  })
  $('.count',reel).textContent=String(current+1).padStart(2,'0')
  $('.counter',reel).style.setProperty('--step',current)
 }
 arrows(reel,change);swipe($('.slides'),change)
 const services=all('.service')
 services.forEach((s,i)=>{
   $('a',s).onclick=()=>window.selectService(i)
 })
 const items=all('.g-item'),modal=$('dialog')
 let selected=0
 function show(i){
  selected=(i+items.length)%items.length
  const name=items[selected].dataset.photo, [label,alt]=window.rubini.photos[name]
  $('img',modal).src='/assets/'+name+'.webp'
  $('img',modal).alt=alt
  $('span',modal).textContent=label+'  ·  '+(selected+1)+' / '+items.length
 }
 items.forEach((el,i)=>el.onclick=()=>{
  
  show(i);modal.showModal();body.style.overflow='hidden'
 })
 modal.onclose=()=>{body.style.overflow=''}
 $('.dismiss',modal).onclick=()=>modal.close()
 modal.onclick=e=>{if(e.target===modal)modal.close()}
 modal.onkeydown=e=>{
  if(e.key==='ArrowRight')show(selected+1)
  if(e.key==='ArrowLeft')show(selected-1)
 }
 arrows(modal,x=>show(selected+x));swipe($('img',modal),x=>show(selected+x))
 if(!window.gsap||!window.ScrollTrigger)return
 gsap.registerPlugin(ScrollTrigger)
 gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
  const defaults={duration:1,ease:'power3.out',clearProps:'transform,opacity,clipPath'}
  gsap.from('.lead .gem path',{strokeDasharray:1,strokeDashoffset:1,duration:1.35,ease:'power2.inOut'})
    gsap.from('.lead>*',{...defaults,opacity:0,y:18,stagger:.1})
    gsap.from('.seal',{...defaults,opacity:0,scale:.7,delay:.35,clearProps:'opacity,scale'})
    gsap.to('.film>img',{scale:1.09,yPercent:4,scrollTrigger:{trigger:'.intro',start:'top top',end:'bottom top',scrub:true}})
  all('.reveal').forEach(el=>{
   const anim={y:22,opacity:0}
   gsap.from(el,{...defaults,...anim,scrollTrigger:{trigger:el,start:'top 96%',once:true}})
  })
 })
})()
