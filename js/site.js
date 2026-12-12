(function(){
"use strict";
const R=document.documentElement,$=(s,c)=>(c||document).querySelector(s),$$=(s,c)=>[...(c||document).querySelectorAll(s)];
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches||/[?&]flat=1/.test(location.search);
const G=window.gsap,ST=window.ScrollTrigger,SP=window.SplitText;
const free=()=>R.classList.remove("cover");
if(!G||!ST){free();R.classList.add("no-gsap")}else{G.registerPlugin(ST);SP&&G.registerPlugin(SP);ST.config({ignoreMobileResize:true});G.ticker.lagSmoothing(0)}
const on=G&&ST&&!calm;

/* القايمة */
const mb=$(".menu-b"),menu=$(".menu");let tlm;
function setMenu(o){
  R.classList.toggle("open",o);mb.setAttribute("aria-expanded",o);document.body.style.overflow=o?"hidden":"";
  $$("main,.foot,.wa").forEach(e=>e.inert=o);
  if(!G)return;if(calm){G.set(menu,{clipPath:o?"inset(0 0 0% 0)":"inset(0 0 100% 0)"});return}
  tlm&&tlm.kill();
  if(o){G.set(menu,{visibility:"visible"});tlm=G.timeline().fromTo(menu,{clipPath:"inset(0 0 100% 0)"},{clipPath:"inset(0 0 0% 0)",duration:.7,ease:"power4.inOut"}).fromTo(".menu nav a",{yPercent:60,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:.6,stagger:.06,ease:"power3.out",clearProps:"all"},"-=.3").fromTo(".menu .side>*",{autoAlpha:0},{autoAlpha:1,stagger:.03,duration:.4,clearProps:"all"},"<.2")}
  else{G.set(menu,{visibility:"visible"});tlm=G.to(menu,{clipPath:"inset(0 0 100% 0)",duration:.45,ease:"power3.inOut",onComplete:()=>G.set(menu,{clearProps:"visibility"})})}
}
mb.addEventListener("click",()=>setMenu(!R.classList.contains("open")));
addEventListener("keydown",e=>{if(e.key==="Escape"&&R.classList.contains("open")){setMenu(false);mb.focus()}});

/* الهيدر بيستخبى وانت نازل ويرجع وانت طالع */
let ly=0;addEventListener("scroll",()=>{const y=scrollY;if(Math.abs(y-ly)>6){$(".head").classList.toggle("up",y>ly&&y>240&&!R.classList.contains("open"));ly=y}},{passive:true});

/* القماش */
const cloths=[];$$("[data-cloth]").forEach(f=>{if(calm||!window.Cloth)return;const c=Cloth.make(f,{drop:on?0:1});if(c)cloths.push(c)});
$$("video").forEach(v=>{if(calm){v.removeAttribute("autoplay");v.pause()}else if(!v.closest("[data-cloth]")){new IntersectionObserver(e=>{if(!v.dataset.held)e[0].isIntersecting?v.play().catch(()=>{}):v.pause()}).observe(v)}});
$$("[data-pause]").forEach(b=>{const v=$("video",b.parentElement);const s=()=>{b.textContent=v.paused?"تشغيل":"إيقاف"};b.addEventListener("click",()=>{if(v.paused){delete v.dataset.held;v.play().catch(()=>{})}else{v.dataset.held=1;v.pause()}});v.addEventListener("play",s);v.addEventListener("pause",s);s()});

/* انتقال الصفحات: أربع شرايط قماش بتنزل */
const bars=$$(".drop i"),dl=$(".drop img");
if(on)document.addEventListener("click",e=>{
  const a=e.target.closest("a[href]");if(!a||e.defaultPrevented||a.target||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin||!/\.html$|\/$/.test(u.pathname)||(u.pathname===location.pathname&&u.hash))return;
  e.preventDefault();G.set(".drop",{visibility:"visible"});
  G.timeline({onComplete:()=>location.href=u.href}).fromTo(bars,{yPercent:-101,y:0},{yPercent:0,duration:.5,stagger:.06,ease:"power3.inOut"});
});
addEventListener("pageshow",e=>{if(e.persisted&&G){free();G.set(".drop",{visibility:"hidden"})}});

/* لعبة القصاقيص: نفس القطع، قماش أقل */
const ws=$("#waste");
if(ws){
  const inp=$(".ba input"),fab=$("#fab"),roll=$("#roll"),say=$(".say"),ps=$$("[data-a]",ws).map(p=>({el:p,a:p.dataset.a.split(",").map(Number),b:p.dataset.b.split(",").map(Number)}));
  const L=(a,b,t)=>a+(b-a)*t,E=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const draw=t=>{const n=ps.length;ps.forEach((p,i)=>{const q=E(Math.min(1,Math.max(0,t*1.5-.5*i/n)));p.el.setAttribute("transform",`translate(${L(p.a[0],p.b[0],q)} ${L(p.a[1],p.b[1],q)}) rotate(${L(p.a[2],p.b[2],q)})`)});
    const f=E(Math.min(1,Math.max(0,t*1.6-.6))),w=L(976,596,f);fab.setAttribute("width",w);fab.setAttribute("x",1000-w);roll.setAttribute("x",1000-w-L(20,74,f));roll.setAttribute("width",L(24,78,f));
    say.textContent=t>.6?"نفس القطع.. وقماش أقل.":"حرّك وشوف الفرق."};
  inp.addEventListener("input",()=>{auto&&auto.kill();draw(+inp.value/100)});let auto;draw(0);
  if(on){const o={t:0};auto=G.to(o,{t:100,duration:2.6,ease:"none",scrollTrigger:{trigger:ws,start:"top 62%",once:true},onUpdate:()=>{inp.value=o.t;draw(o.t/100)}})}else{inp.value=100;draw(1)}
}

/* الفورم */
const form=$("#join");if(form)initForm(form);
function initForm(f){
  const sets=$$("fieldset",f),bar=$(".bar i"),er=$(".err"),next=$(".btn",f),back=$(".back",f),n=sets.length;let i=0;
  const q=new URLSearchParams(location.search).get("t");if(q){const r=$(`input[name=track][value="${CSS.escape(q)}"]`,f);if(r)r.checked=true}
  const im=$$(".join .im img");
  const isF=()=>f.track.value==="factory";
  const list=()=>sets.filter(s=>!s.dataset.only||(s.dataset.only==="factory")===isF());
  function pic(){const k=f.track.value;im.forEach(x=>x.style.opacity=(x.dataset.k===(k||"0"))?1:0)}
  function show(d){const l=list();sets.forEach(s=>s.hidden=s!==l[i]);bar.style.width=(i+1)/l.length*100+"%";back.hidden=!i;next.textContent=i===l.length-1?"أرسل على الواتساب":"التالي";er.textContent="";pic();
    if(d&&on)G.fromTo(l[i],{x:d*-36,autoAlpha:0},{x:0,autoAlpha:1,duration:.5,ease:"power3.out",clearProps:"all"});if(d){const t=$("input",l[i]);t&&t.focus({preventScroll:true});f.scrollIntoView({block:"start",behavior:"instant"});scrollTo(0,0)}}
  function ok(){const s=list()[i],r=$$("input[type=radio]",s);
    if(r.length&&!r.some(x=>x.checked)){er.textContent="اختر إجابة عشان نكمّل.";return false}
    for(const x of $$("input:not([type=radio])",s)){const v=x.value.trim();if(!v||(x.type==="tel"&&v.replace(/[^\d٠-٩]/g,"").length<9)){er.textContent=x.type==="tel"?"اكتب رقم جوال صحيح.":"اكتب اسمك.";x.setAttribute("aria-invalid","true");x.focus();return false}x.removeAttribute("aria-invalid")}
    return true}
  back.addEventListener("click",()=>{i--;show(-1)});f.addEventListener("change",()=>{er.textContent="";pic()});f.addEventListener("input",()=>er.textContent="");
  f.addEventListener("submit",e=>{e.preventDefault();if(!ok())return;if(i<list().length-1){i++;show(1);return}
    const g=name=>{const r=$(`input[name=${name}]:checked`,f);return r?r.nextElementSibling.textContent:""};
    const m=["طلب جديد من موقع جربر توجيذر","الاسم: "+f.name.value.trim(),"الجوال: "+f.phone.value.trim(),"المسار: "+g("track")].concat(isF()?["المطلوب: "+g("need")]:["المستوى: "+g("level"),"الهدف: "+g("goal"),"الحضور: "+g("where")]);
    const u="https://wa.me/"+f.dataset.wa+"?text="+encodeURIComponent(m.join("\n"));$("#walink").href=u;f.hidden=true;const d=$(".done");d.hidden=false;scrollTo(0,0);d.focus({preventScroll:true});window.open(u,"_blank","noopener")});
  show(0);
}

/* الحركة */
if(!on){free();cloths.forEach(c=>c.state.drop=1);return}
const lines=(el,o)=>{o=o||{};if(!SP)return G.from(el,{autoAlpha:0,y:30,...o});
  return SP.create(el,{type:"lines",mask:"lines",linesClass:"ln",autoSplit:true,onSplit:s=>G.fromTo(s.lines,{yPercent:125},{yPercent:0,duration:1.1,stagger:.12,ease:"power4.out",...o})})};
const ready=Promise.race([Promise.all([document.fonts.ready,new Promise(r=>{if(!cloths[0])return r();cloths[0].onready=r;if(cloths[0].ready)r()})]),new Promise(r=>setTimeout(r,1100))]);
let first=true;try{first=!sessionStorage.gt;sessionStorage.gt=1}catch(e){}
ready.then(()=>{
  G.set(".drop",{visibility:"visible"});G.set(bars,{y:0,yPercent:0});G.set(dl,{autoAlpha:1});free();
  const tl=G.timeline({onComplete:()=>G.set(".drop",{visibility:"hidden"})});
  if(first)tl.fromTo(dl,{scale:.86},{scale:1,duration:.7,ease:"power3.out"});
  tl.to(dl,{autoAlpha:0,duration:.25}).to(bars,{yPercent:-101,duration:.85,stagger:{each:.08,from:"end"},ease:"power4.inOut"},"-=.15").add("in","-=.55");
  const h1=$("[data-h1]");if(h1)lines(h1,{delay:tl.labels.in});
  const di=$$("[data-in]");if(di.length)tl.fromTo(di,{y:26,autoAlpha:0},{y:0,autoAlpha:1,duration:.8,stagger:.1,ease:"power3.out"},"in+=.25");
  if(cloths[0]&&!cloths[0].ready){/* القماش لسه بيتجهّز: الفيديو نفسه يتفرد، والقماش يكمّل بعده */cloths[0].state.drop=1;tl.fromTo("[data-cloth]",{clipPath:"inset(0 0 100% 0)"},{clipPath:"inset(0 0 0% 0)",duration:1.1,ease:"power4.inOut",clearProps:"clipPath"},"in")}
  else if(cloths[0])tl.to(cloths[0].state,{drop:1,duration:1.9,ease:"power3.inOut"},"in+=.1").add(()=>cloths[0].gust(1.1),"in+=1.4");
  cloths.slice(1).forEach(c=>G.to(c.state,{drop:1,duration:1.6,ease:"power3.inOut"}));
  $$("[data-l]").forEach(e=>lines(e,{scrollTrigger:{trigger:e,start:"top 86%",once:true}}));
  $$("[data-up]").forEach(e=>G.fromTo(e,{y:34,autoAlpha:0},{y:0,autoAlpha:1,duration:.9,ease:"power3.out",scrollTrigger:{trigger:e,start:"top 90%",once:true}}));
  /* الصورة بتتفرد زي توب القماش */
  $$("[data-roll]").forEach(e=>G.timeline({scrollTrigger:{trigger:e,start:"top 82%",once:true}}).fromTo(e,{clipPath:"inset(0 0 100% 0)"},{clipPath:"inset(0 0 0% 0)",duration:1.2,ease:"power4.inOut"}).fromTo($("img,video",e),{scale:1.18},{scale:1,duration:1.5,ease:"power3.out",clearProps:"transform"},0));
  $$(".lines li").forEach(e=>G.to(e,{"--p":1,ease:"none",scrollTrigger:{trigger:e,start:"top 88%",end:"top 52%",scrub:.5}}));
  $$(".ways a").forEach((a,i)=>G.timeline({scrollTrigger:{trigger:a,start:"top 88%",once:true}}).fromTo($(".pic",a),{width:0},{width:"1.75em",duration:1.2,ease:"power4.inOut",clearProps:"width"}).fromTo($$("span:not(.pic),small",a),{yPercent:30,autoAlpha:0},{yPercent:0,autoAlpha:1,stagger:.08,duration:.8,ease:"power3.out"},.1));
  /* الجملة الكبيرة بتتملي مع السكرول */
  $$(".big").forEach(e=>{e.innerHTML=e.textContent.trim().split(/\s+/).map(w=>`<span class="w">${w}</span>`).join(" ");G.fromTo($$(".w",e),{opacity:.16},{opacity:1,stagger:.5,ease:"none",scrollTrigger:{trigger:e,start:"top 80%",end:"bottom 52%",scrub:.4}})});
  /* العلّاقة بتتهزّ مع السكرول والسحب */
  const hs=$$(".hung");if(hs.length){
    G.fromTo(hs,{yPercent:-104,rotation:i=>i%2?5:-5},{yPercent:0,rotation:0,duration:1.5,stagger:.12,ease:"elastic.out(1,.75)",scrollTrigger:{trigger:".rack",start:"top 74%",once:true}});
    const sw={r:0};const set=hs.map(h=>G.quickSetter(h,"rotation","deg"));const go=v=>{const r=G.utils.clamp(-3.2,3.2,v);if(Math.abs(r)<Math.abs(sw.r)+.4)return;G.killTweensOf(sw);G.timeline().to(sw,{r,duration:.18,ease:"power2.out",onUpdate:ap}).to(sw,{r:0,duration:2,ease:"elastic.out(1,.28)",onUpdate:ap})};
    const ap=()=>set.forEach((f,i)=>f(sw.r*(1-.12*i)));let armed=false;ST.create({trigger:".rack",start:"top 40%",onEnter:()=>G.delayedCall(1.6,()=>armed=true)});
    ST.create({trigger:".rack",start:"top bottom",end:"bottom top",onUpdate:s=>armed&&go(s.getVelocity()/700)});
    const u=$(".rack ul");let x=0;u.addEventListener("scroll",()=>{const d=u.scrollLeft-x;x=u.scrollLeft;if(armed&&Math.abs(d)>2)go(d/7)},{passive:true});
    hs.forEach(h=>h.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&armed)G.fromTo(h,{rotation:0},{keyframes:{rotation:[0,1.6,-1,.5,0]},duration:1.3,ease:"sine.inOut"})}));
  }
  ST.create({onUpdate:s=>{const v=Math.abs(s.getVelocity());if(v>400)cloths.forEach(c=>c.gust(v/22000))}});
  const nm=$(".name");if(nm)G.fromTo(nm,{backgroundPosition:"50% 0px"},{backgroundPosition:"50% -420px",ease:"none",scrollTrigger:{trigger:nm,start:"top bottom",end:"bottom bottom",scrub:.6}});
  addEventListener("load",()=>ST.refresh());ST.refresh();window.__ready=true;
});
setTimeout(free,5000);
})();
