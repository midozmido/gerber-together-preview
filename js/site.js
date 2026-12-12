(function(){
"use strict";
const R=document.documentElement,$=(s,c)=>(c||document).querySelector(s),$$=(s,c)=>[...(c||document).querySelectorAll(s)];
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches||/[?&]flat=1/.test(location.search);
const G=window.gsap,ST=window.ScrollTrigger,SP=window.SplitText;
const free=()=>R.classList.remove("cover");
if(!G||!ST){free();R.classList.add("no-gsap")}else{G.registerPlugin(ST);SP&&G.registerPlugin(SP);ST.config({ignoreMobileResize:true});G.ticker.lagSmoothing(0)}
const on=G&&ST&&!calm;

/* منيو الموبايل */
const mb=$(".menu-b");
function setMenu(o){R.classList.toggle("open",o);mb.setAttribute("aria-expanded",o);document.body.style.overflow=o?"hidden":"";$$("main,.foot,.wa").forEach(e=>e.inert=o)}
mb.addEventListener("click",()=>setMenu(!R.classList.contains("open")));
matchMedia("(min-width:1100px)").addEventListener("change",()=>setMenu(false));

/* منيو اللابتوب: بالماوس، وبالزرار للكيبورد واللمس */
const nis=$$(".ni.has");let tm;
const openNi=n=>nis.forEach(x=>{const o=x===n;x.classList.toggle("on",o);$("button",x).setAttribute("aria-expanded",o)});
nis.forEach(n=>{
  n.addEventListener("pointerenter",e=>{if(e.pointerType!=="mouse")return;clearTimeout(tm);tm=setTimeout(()=>openNi(n),nis.some(x=>x.classList.contains("on"))?40:130)});
  n.addEventListener("pointerleave",e=>{if(e.pointerType!=="mouse")return;clearTimeout(tm);tm=setTimeout(()=>openNi(null),220)});
  $("button",n).addEventListener("click",()=>{clearTimeout(tm);openNi(n.classList.contains("on")&&!n.matches(":hover")?null:n)});
  n.addEventListener("focusout",e=>{if(!n.contains(e.relatedTarget)&&!n.matches(":hover"))openNi(null)});
});
document.addEventListener("pointerdown",e=>{if(!e.target.closest(".ni.has"))openNi(null)});
addEventListener("keydown",e=>{if(e.key!=="Escape")return;const n=$(".ni.on");if(n){openNi(null);$("button",n).focus()}if(R.classList.contains("open")){setMenu(false);mb.focus()}});
addEventListener("scroll",()=>$(".head").classList.toggle("up",scrollY>80),{passive:true});

/* زرار الواتساب بيختفي عند الفوتر والفورم عشان مايغطيش حاجة */
const wa=$(".wa"),cov=new Set();if(wa)$$(".foot,.jw").forEach(t=>new IntersectionObserver(e=>{e[0].isIntersecting?cov.add(t):cov.delete(t);wa.classList.toggle("off",cov.size>0)}).observe(t));

/* الفيديوهات: عادية، بتقف لما تخرج من الشاشة */
$$("video").forEach(v=>{if(calm){v.removeAttribute("autoplay");v.pause();return}new IntersectionObserver(e=>{if(!v.dataset.held)e[0].isIntersecting?v.play().catch(()=>{}):v.pause()}).observe(v)});
$$("[data-pause]").forEach(b=>{const v=$("video",b.parentElement),s=()=>{b.textContent=v.paused?"تشغيل":"إيقاف"};b.addEventListener("click",()=>{if(v.paused){delete v.dataset.held;v.play().catch(()=>{})}else{v.dataset.held=1;v.pause()}});v.addEventListener("play",s);v.addEventListener("pause",s);s()});

/* انتقال الصفحات: أربع شرايط قماش بتنزل */
const bars=$$(".drop i"),dl=$(".drop img");
document.addEventListener("click",e=>{
  const a=e.target.closest("a[href]");if(!a||e.defaultPrevented||a.target||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;
  if(u.pathname===location.pathname&&u.hash){if(R.classList.contains("open"))setMenu(false);openNi(null);return}
  if(!on||!/\.html$|\/$/.test(u.pathname))return;
  e.preventDefault();G.set(".drop",{visibility:"visible"});
  G.timeline({onComplete:()=>location.href=u.href}).fromTo(bars,{yPercent:-101,y:0},{yPercent:0,duration:.5,stagger:.06,ease:"power3.inOut"});
});
addEventListener("pageshow",e=>{if(e.persisted&&G){free();setMenu(false);openNi(null);G.set(".drop",{visibility:"hidden"})}});

/* لعبة القصاقيص: نفس القطع، قماش أقل */
const ws=$("#waste");
if(ws){
  const inp=$(".ba input"),fab=$("#fab"),roll=$("#roll"),say=$(".say"),ps=$$("[data-a]",ws).map(p=>({el:p,a:p.dataset.a.split(",").map(Number),b:p.dataset.b.split(",").map(Number)}));
  const L=(a,b,t)=>a+(b-a)*t,E=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;let auto;
  const draw=t=>{const n=ps.length;ps.forEach((p,i)=>{const q=E(Math.min(1,Math.max(0,t*1.5-.5*i/n)));p.el.setAttribute("transform",`translate(${L(p.a[0],p.b[0],q)} ${L(p.a[1],p.b[1],q)}) rotate(${L(p.a[2],p.b[2],q)})`)});
    const f=E(Math.min(1,Math.max(0,t*1.6-.6))),w=L(976,596,f);fab.setAttribute("width",w);fab.setAttribute("x",1000-w);roll.setAttribute("x",1000-w-L(20,74,f));roll.setAttribute("width",L(24,78,f));
    say.textContent=t>.6?"نفس القطع.. وقماش أقل.":"حرّك وشوف الفرق."};
  inp.addEventListener("input",()=>{auto&&auto.kill();draw(+inp.value/100)});draw(0);
  if(on){const o={t:0};auto=G.to(o,{t:100,duration:2.6,ease:"none",scrollTrigger:{trigger:ws,start:"top 62%",once:true},onUpdate:()=>{inp.value=o.t;draw(o.t/100)}})}else{inp.value=100;draw(1)}
}

/* الفورم */
const form=$("#join");if(form)initForm(form);
function initForm(f){
  const sets=$$("fieldset",f),prog=$(".prog",f),cnt=$(".cnt",f),er=$(".err"),next=$(".btn[type=submit]",f),back=$(".back",f),im=$$(".jp img"),cap=$$("[data-c]");let i=0;
  const q=new URLSearchParams(location.search).get("t");if(q){const r=$(`input[name=track][value="${CSS.escape(q)}"]`,f);if(r)r.checked=true}
  const isF=()=>f.track.value==="factory",list=()=>sets.filter(s=>!s.dataset.only||(s.dataset.only==="factory")===isF());
  function pic(){const k=f.track.value||"0";im.forEach(x=>x.style.opacity=x.dataset.k===k?1:0);cap.forEach(x=>x.hidden=x.dataset.c!==k)}
  function show(d){const l=list();sets.forEach(s=>s.hidden=s!==l[i]);prog.innerHTML=l.map((_,k)=>`<i class="${k<=i?"on":""}"></i>`).join("");cnt.textContent=`سؤال ${i+1} من ${l.length}`;back.hidden=!i;next.textContent=i===l.length-1?"أرسل على الواتساب":"التالي";er.textContent="";pic();
    if(d&&on)G.fromTo(l[i],{x:d*-36,autoAlpha:0},{x:0,autoAlpha:1,duration:.5,ease:"power3.out",clearProps:"all"});
    if(d){const t=$("input:checked",l[i])||$("input",l[i]);t&&t.focus({preventScroll:true});const y=f.getBoundingClientRect().top+scrollY-$(".bar").offsetHeight-30;if(scrollY>y)scrollTo(0,y)}}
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
if(!on){free();return}
/* الهيدنج بيطلع سطر سطر من غير أي قناع، فمفيش حرف بيتقص. وبعد الحركة النص بيرجع زي ما هو */
const lines=(el,o)=>{if(!SP)return G.fromTo(el,{autoAlpha:0,y:30},{autoAlpha:1,y:0,duration:.9,ease:"power3.out",...o});
  const s=SP.create(el,{type:"lines"});return G.fromTo(s.lines,{y:()=>el.offsetHeight/s.lines.length*.55,opacity:0},{y:0,opacity:1,duration:1,stagger:.12,ease:"power4.out",...o,onComplete:()=>s.revert()})};
let first=true;try{first=!sessionStorage.gt;sessionStorage.gt=1}catch(e){}
Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1200))]).then(()=>{
  G.set(".drop",{visibility:"visible"});G.set(bars,{y:0,yPercent:0});G.set(dl,{autoAlpha:1});free();
  const tl=G.timeline({onComplete:()=>G.set(".drop",{visibility:"hidden"})});
  if(first)tl.fromTo(dl,{scale:.86},{scale:1,duration:.45,ease:"power3.out"});
  tl.to(dl,{autoAlpha:0,duration:.25}).to(bars,{yPercent:-101,duration:.75,stagger:{each:.07,from:"end"},ease:"power4.inOut"},"-=.15").add("in","-=.55");
  const h1=$("[data-h1]");if(h1)lines(h1,{delay:tl.labels.in});
  const di=$$("[data-in]");if(di.length)tl.fromTo(di,{y:24,autoAlpha:0},{y:0,autoAlpha:1,duration:.8,stagger:.09,ease:"power3.out",clearProps:"all"},"in+=.2");
  const once=(t,s)=>({trigger:t,start:s||"top 88%",once:true});
  /* خط الفاصل بيترسم، وبعده العنوان */
  $$(".sh").forEach(e=>{const h=$("h2",e);lines(h,{scrollTrigger:once(e)});const r=$$(".lb,.lead,.go",e);if(r.length)G.fromTo(r,{y:18,autoAlpha:0},{y:0,autoAlpha:1,duration:.8,stagger:.08,ease:"power3.out",scrollTrigger:once(e)})});
  $$(".win,.tbl,.two,.offer,.path,.faq,.ways .row,.cells.box,.note").forEach(e=>G.fromTo(e,{y:38,autoAlpha:0},{y:0,autoAlpha:1,duration:.9,ease:"power3.out",clearProps:"transform,opacity,visibility",scrollTrigger:once(e,"top 92%")}));
  $$(".cells.box,.path ol").forEach(e=>G.fromTo([...e.children],{opacity:.15},{opacity:1,stagger:.14,duration:.7,ease:"none",scrollTrigger:once(e,"top 78%")}));
  $$(".hook p").forEach(e=>lines(e,{scrollTrigger:once(e)}));
  $$(".ways .pic").forEach(e=>G.fromTo(e,{width:0},{width:"1.7em",duration:1.1,ease:"power4.inOut",clearProps:"width",scrollTrigger:once(e)}));
  $$(".big").forEach(e=>{e.innerHTML=e.textContent.trim().split(/\s+/).map(w=>`<span class="w">${w}</span>`).join(" ");G.fromTo($$(".w",e),{opacity:.18},{opacity:1,stagger:.5,ease:"none",scrollTrigger:{trigger:e,start:"top 82%",end:"bottom 58%",scrub:.4}})});
  const hs=$$(".hung");if(hs.length)G.fromTo(hs,{yPercent:-104},{yPercent:0,duration:1.1,stagger:.1,ease:"power4.out",clearProps:"transform",scrollTrigger:once(".rack","top 78%")});
  addEventListener("load",()=>ST.refresh());$$("details").forEach(d=>d.addEventListener("toggle",()=>ST.refresh()));ST.refresh();window.__ready=true;
});
setTimeout(free,5000);
})();
