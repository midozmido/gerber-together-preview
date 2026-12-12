/* قماش حقيقي معلّق: الفيديو أو الصورة مطبوعين عليه، والهوا والماوس بيحركوه */
(function(){
"use strict";
const VS=`#version 300 es
in vec2 uv;in vec3 rip;uniform vec2 size,pad,res;uniform float t,drop,gust,pleats;out vec2 vUv;out vec3 vN;out float vE;
const float PI=3.14159265;
float H(vec2 p){
  float f=p.x*pleats*PI*2.;
  float fold=cos(f+sin(p.y*2.1+t*.35)*.55)*(.55+.45*p.y)*(1.+.35*sin(p.x*7.+1.3));
  float wind=sin(p.x*5.2-t*1.25+p.y*2.4)*.95*p.y+sin(p.x*11.+t*1.7-p.y*4.2)*.34*p.y;
  float roll=exp(-pow((drop-p.y)*9.,2.))*(1.-drop)*5.;
  return fold*.62+wind*(.75+gust)+roll;
}
void main(){
  vec2 p=vec2(uv.x,uv.y*1.);float e=.004;
  float h=H(p)+rip.x;
  vec2 g=vec2(H(p+vec2(e,0.))-H(p-vec2(e,0.)),H(p+vec2(0.,e))-H(p-vec2(0.,e)))/(2.*e)+rip.yz;
  float amp=size.y*.026;
  vec2 pos=vec2(p.x*size.x,min(p.y,drop)*size.y);
  float sag=abs(sin(p.x*pleats*PI))*size.y*.012*(1.-p.y);
  pos.y+=sag+sin(p.x*4.+t*.8)*size.y*.008*p.y*(1.+gust)+gust*-size.y*.03*p.y;
  pos.x+=sin(p.y*2.4+t*.9+p.x*2.)*size.y*.012*p.y*(1.+gust);
  float z=h*amp;float k=1./(1.-z/(size.y*3.4));
  vec2 c=size*vec2(.5,.42);pos=c+(pos-c)*k;
  vec2 q=(pos+pad)/res*2.-1.;
  gl_Position=vec4(q.x,-q.y,0.,1.);
  vUv=p;vN=normalize(vec3(-g.x*amp/size.x,-g.y*amp/size.y,1.));vE=p.y>drop?0.:1.;
}`;
const FS=`#version 300 es
precision highp float;in vec2 vUv;in vec3 vN;in float vE;uniform sampler2D tex;uniform vec2 crop;out vec4 o;
void main(){
  if(vE<.5)discard;
  vec2 u=(vUv-.5)*crop+.5;vec3 n=normalize(vN);
  u+=n.xy*.012;vec3 c=texture(tex,clamp(u,0.,1.)).rgb;
  vec3 l=normalize(vec3(-.55,-.35,.8));float d=dot(n,l);float base=dot(vec3(0.,0.,1.),l);
  float s=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),14.);
  c*=1.+(d-base)*1.8;c+=s*.1+max(d-base,0.)*.12;
  o=vec4(c,1.);
}`;
function make(fig,opts){
  const media=fig.querySelector("video,img");if(!media)return null;
  const cv=document.createElement("canvas");cv.setAttribute("aria-hidden","true");
  const gl=cv.getContext("webgl2",{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:"low-power"});
  if(!gl)return null;
  /* التجهيز في الخلفية: الصفحة ماتستناش كارت الشاشة */
  const par=gl.getExtension("KHR_parallel_shader_compile");
  const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);return s};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);let built=0;
  const NX=120,NY=44,W=NX+1,HH=NY+1,uv=new Float32Array(W*HH*2),rip=new Float32Array(W*HH*3),idx=new Uint16Array(NX*NY*6);
  let k=0;for(let j=0;j<HH;j++)for(let i=0;i<W;i++){uv[k++]=i/NX;uv[k++]=j/NY}
  k=0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*W+i;idx[k++]=a;idx[k++]=a+1;idx[k++]=a+W;idx[k++]=a+1;idx[k++]=a+W+1;idx[k++]=a+W}
  const buf=(d,n,s,u)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u);const l=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,0,0);return b};
  let rb;const U={};
  function build(){
  if(par&&!gl.getProgramParameter(pr,par.COMPLETION_STATUS_KHR))return false;
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){built=-1;return false}
  gl.useProgram(pr);buf(uv,"uv",2,gl.STATIC_DRAW);rb=buf(rip,"rip",3,gl.DYNAMIC_DRAW);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
  ["size","pad","res","t","drop","gust","pleats","crop"].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
  const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
  [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,a[0],a[1]));
  built=1;return true}
  /* موجة الماوس: شبكة صغيرة بمعادلة موج */
  const h=new Float32Array(W*HH),v=new Float32Array(W*HH);let calm=true;
  function wave(){
    if(calm)return;let m=0;
    for(let j=1;j<HH;j++)for(let i=0;i<W;i++){const a=j*W+i,c=h[a];
      const lap=(i?h[a-1]:c)+(i<NX?h[a+1]:c)+h[a-W]+(j<NY?h[a+W]:c)-4*c;v[a]=(v[a]+lap*.22-c*.012)*.962}
    for(let a=W;a<h.length;a++){h[a]+=v[a];const q=Math.abs(h[a]);if(q>m)m=q}
    for(let j=0;j<HH;j++)for(let i=0;i<W;i++){const a=j*W+i;rip[a*3]=h[a];
      rip[a*3+1]=((i<NX?h[a+1]:h[a])-(i?h[a-1]:h[a]))*NX*.5;rip[a*3+2]=((j<NY?h[a+W]:h[a])-(j?h[a-W]:h[a]))*NY*.5}
    gl.bindBuffer(gl.ARRAY_BUFFER,rb);gl.bufferSubData(gl.ARRAY_BUFFER,0,rip);if(m<.004){h.fill(0);v.fill(0);calm=true}
  }
  function poke(x,y,f){calm=false;const ci=x*NX,cj=y*NY;for(let j=1;j<HH;j++)for(let i=0;i<W;i++){const d=((i-ci)*(i-ci)+(j-cj)*(j-cj)*1.6)/34;if(d<5)v[j*W+i]+=f*Math.exp(-d)}}
  const S={drop:opts.drop==null?1:opts.drop,gust:0};let cap=1.5,slow=0,seen=0,lvl=0;let sw=0,shh=0,ready=false,vis=true,raf=0,last=0,padX=0,frame=-1;
  function size(){
    sw=fig.clientWidth;shh=fig.clientHeight;padX=innerWidth<1000?20:30;const d=Math.min(devicePixelRatio||1,innerWidth<700?Math.min(2,cap+.5):cap),w=sw+padX*2,hh=shh+80;
    cv.width=Math.round(w*d);cv.height=Math.round(hh*d);gl.viewport(0,0,cv.width,cv.height);
    gl.uniform2f(U.size,sw,shh);gl.uniform2f(U.pad,padX,0);gl.uniform2f(U.res,w,hh);gl.uniform1f(U.pleats,Math.max(4,Math.round(sw/130)));
    const mw=media.videoWidth||media.naturalWidth||16,mh=media.videoHeight||media.naturalHeight||9,ma=mw/mh,sa=sw/shh;
    ma>sa?gl.uniform2f(U.crop,sa/ma,1):gl.uniform2f(U.crop,1,ma/sa);
  }
  function upload(){
    if(media.tagName==="VIDEO"){if(media.readyState<2)return;if(media.currentTime===frame&&ready)return;frame=media.currentTime}else if(ready||!media.complete||!media.naturalWidth)return;
    try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,media)}catch(e){return}
    if(!ready){ready=true;size();fig.classList.add("on");api.onready&&api.onready()}
  }
  function tick(now){
    raf=0;if(!vis||built<0)return;raf=requestAnimationFrame(tick);if(!built&&!build())return;if(now-last<(lvl>1?31:15))return;
    /* لو الجهاز ضعيف: دقة أقل، بعدين نص الفريمات، وبعدين الفيديو العادي */
    if(ready&&last&&now-last<700){seen++;slow+=now-last;if(seen>(lvl?30:18)){const avg=slow/seen;seen=slow=0;if(avg>(lvl>1?62:34)){lvl++;if(lvl<3){cap=lvl>1?.75:1;size()}else{fig.classList.remove("on");cv.remove();vis=false;cancelAnimationFrame(raf);raf=0;return}}}}
    last=now;
    upload();if(!ready)return;wave();S.gust*=.95;
    gl.uniform1f(U.t,now/1000);gl.uniform1f(U.drop,S.drop);gl.uniform1f(U.gust,S.gust);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
  }
  fig.appendChild(cv);
  let px=0,py=0;fig.addEventListener("pointermove",e=>{const r=fig.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,s=Math.hypot(e.clientX-px,e.clientY-py);px=e.clientX;py=e.clientY;poke(x,y,Math.min(s,60)*.011)},{passive:true});
  new ResizeObserver(()=>ready&&size()).observe(fig);
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(media.tagName==="VIDEO"&&!media.dataset.held){vis?media.play().catch(()=>{}):media.pause()}if(vis&&!raf)raf=requestAnimationFrame(tick)},{rootMargin:"80px"}).observe(fig);
  cv.addEventListener("webglcontextlost",()=>{fig.classList.remove("on");cv.remove();vis=false});
  const api={get level(){return lvl},state:S,gust:g=>{S.gust=Math.min(2.2,S.gust+g)},onready:null,get ready(){return ready}};raf=requestAnimationFrame(tick);return api;
}
window.Cloth={make};
})();
