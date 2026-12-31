// BodyGuide 6ef8ac7 by GalianoAI, CC BY-SA 4.0 (see CREDITS.md).
// Extracted binary decoder, shaders, fibre shading and layer masks only.
// Geometry is in model coordinates; sid indexes the per-component state texture.
import * as T from './public/three.module.min.js';

export function decode(b) {
  if (b.length < 4) throw Error('Truncated header');
  const n=new DataView(b.buffer).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),o=4+n;let base=0;
 for(const L of H.L){const N=L.nv,P=new Float32Array(N*3),p=o+L.p;for(let a=0;a<3;a++){let s=0;for(let i=0;i<N;i++){const j=p+a*N+i,k=b[j]|b[j+3*N]<<8|b[j+6*N]<<16;s+=(k>>>1)^-(k&1);const v=s/65535*H.sp+H.lo[a];if(a==0)P[i*3]=v;else if(a==1)P[i*3+2]=-v;else P[i*3+1]=v-.86}}
  const M=L.nf*3,I=new Uint32Array(M),q=o+L.i;let hi=0;for(let i=0;i<M;i++){const k=b[q+i]|b[q+M+i]<<8|b[q+2*M+i]<<16,x=hi-k;I[i]=x;if(x==hi)hi++}
  const S=new Float32Array(N);let c=0;L.st=[];L.cn.forEach((n,k)=>{L.st.push(c);S.fill(base+k,c,c+n);c+=n});L.base=base;base+=L.cn.length;const g=L.g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('sid',new T.BufferAttribute(S,1));g.setAttribute('ao',new T.BufferAttribute(b.slice(o+L.a,o+L.a+N),1,true));g.setIndex(new T.BufferAttribute(I,1));g.computeVertexNormals();L.P=P;if(L.r!=null)L.R=b.slice(o+L.r,o+L.r+N)}
 H.n=base;return H}
// ---- colours of the parts
const COL=[[/Oesophagus/,'#D98A76'],[/Diaphragm/,'#A8382F'],[/Thyroid gland/,'#B5453C'],[/Suprarenal/,'#E0A33A'],[/Parotid|Submandibular/,'#D9A877'],[/tonsil$|Palatine tonsil|Gingiva/,'#D9707A'],[/Ureter/,'#E8C889'],[/eyeball/,'#F4F1EC'],[/Iris/,'#3B6E8F'],[/Optic/,'#E9C65A'],[/Epiglottis/,'#E3B7A6'],[/incisor|canine|molar/,'#FBF8EF'],[/ventricle|atrium/,'#B3202A'],[/coronary|interventricular|aort|artery|trunk$|Brachiocephalic|Subclavian/i,'#CF2A2C'],[/vena cava/,'#34559E'],[/lung/,'#DDA39B'],[/Liver/,'#7A2B27'],[/Stomach|Duodenum/,'#D88F7C'],[/colon|appendix/,'#C67C66'],[/Jejunum/,'#DDA088'],[/Gallbladder/,'#5B8C4C'],[/Spleen/,'#71284A'],[/Pancreas/,'#DDB074'],[/Kidney/,'#8A3427'],[/bladder/,'#E2BC86'],[/Trachea|bronch/,'#D5DEE2'],[/Tongue/,'#C9646A'],[/disc |meniscus|Meniscus|symphysis/,'#86BFD2'],[/ligament|membrane/,'#E9E2D2'],[/[Cc]artilage/,'#C9DBE0'],[/gyrus|gyri|lobule|pole/,'#DFAEA6'],[/Pons|Medulla|Midbrain/,'#D9A29A']];
const ORGN=/Oesophagus|Diaphragm|Thyroid gland|Suprarenal|Parotid|Submandibular|tonsil|Tonsil|Ureter|ventricle|atrium|coronary|interventricular|aort|Aort|artery|ulmonary|Brachiocephalic|vena cava|lobe of|Liver|Stomach|Duodenum|colon|appendix|Jejunum|Gallbladder|Spleen|Pancreas|Kidney|Urinary|bronch/,CAGE=/ rib(\.|$)|Femoral artery|sternum|Costal cartilage|Xiphoid|Clavicle|Scapula|Diaphragm|(Frontal|Parietal|Occipital|Temporal) bone/;
const hx=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255);
const VS=`attribute float sid,ao;uniform sampler2D tC,tS,tA;uniform float uN;varying vec3 vN,vP,vV;varying float vA;varying vec4 vC,vS,vX;void main(){float u=(sid+.5)/uN;vC=texture2D(tC,vec2(u,.5));vS=texture2D(tS,vec2(u,.5));vX=texture2D(tA,vec2(u,.5));vP=position;vA=ao;vec4 m=modelViewMatrix*vec4(position,1.);vV=m.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*m;}`;
const FS=`precision highp float;uniform vec4 uL;uniform vec2 uX;uniform float uF,uK,uT,uMid,uM,uW;varying vec3 vN,vP,vV;varying float vA;varying vec4 vC,vS,vX;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec2 q=gl_FragCoord.xy-uL.xy;float a=atan(q.y,q.x),R=uL.z*(1.+.045*sin(a*3.+uT*1.3)+.03*sin(a*5.-uT*1.9)),d=length(q),near=step(-uMid,vV.z);bool ff=gl_FrontFacing;if(vP.x<uX.x||vP.x>uX.y){if(uK>.5)discard;d=1e5;}if(vS.g>.5)discard;float hw=max(uF,uW);vec3 N=normalize(vN);if(!ff)N=-N;vec3 V=normalize(-vV),c=vC.rgb;float hi=vS.r,ao=vA,sp=.12,e=0.;
if(uK<.5){if(d<R&&(near>.5||uM>.5))discard;float w=uL.w*1.5;e=smoothstep(w*3.,0.,d-R)*near;c=mix(vec3(.93,.92,.905),vec3(.80,.36,.31),smoothstep(w*1.6,w*.6,d-R)*near);if(!ff)c=mix(vec3(.62,.61,.60),vec3(.50,.17,.15)*(.55+.45*ao),step(d,R*1.25));ao=mix(.42,1.,ao);sp=.22;}
else if(uK<1.5){float r=R*mix(.60,.80,uF);if(d>R+3.*uL.w)discard;if(uM>1.5||(uM<.5&&d<r&&near>.5&&hi<.5))discard;vec3 x=normalize(vX.xyz);float t=dot(vP,x);float f=mix(ns((vP-x*t)*1500.+x*t*45.),.5,step(.8,c.g)),f2=ns((vP-x*t)*520.+x*t*18.);c*=.80+.30*f+.16*f2;c=mix(c,vec3(.90,.83,.74)*(.85+.2*f),vC.a);ao=mix(.34,1.,pow(ao,.62));float s=smoothstep(R*.72,R,d)*step(uM,.5);c*=1.-.42*s*(1.-hi);sp=.30;if(!ff&&hi<.5)c*=.5;}
else{if(d>R+3.*uL.w)discard;ao=mix(.30,1.,pow(ao,.55));float s=smoothstep(R*.45,R*.80,d)*step(uM,.5);c*=1.-.35*s*(1.-hi);sp=uK>2.5?.35:.24;}
c=mix(c,mix(vec3(dot(c,vec3(.33))),c,.72)*.94+.05,uF*(1.-hi)*step(.5,uK));
c=mix(c,uK>2.5?vec3(1.,.80,.10):uK<1.5?c*1.05+vec3(.24,.0,-.02):mix(c,vec3(.98,.20,.11),.5),hw*hi);
c=pow(c,vec3(2.2));vec3 L1=normalize(vec3(-.55,.75,.62)),L2=normalize(vec3(.9,.15,-.10)),HH=normalize(L1+V);float k=max(dot(N,L1),0.),k2=max(dot(N,L2),0.),fr=pow(1.-max(dot(N,V),0.),3.);
vec3 o=c*(mix(vec3(.17,.19,.23),vec3(.44,.48,.54),N.y*.5+.5)*ao+vec3(1.,.95,.88)*k*.86*mix(.55,1.,ao)+vec3(.42,.55,.72)*k2*.55);o+=sp*pow(max(dot(N,HH),0.),42.)*ao+fr*.20*ao*vec3(.75,.88,1.);o+=c*hw*hi*(uK<1.5?.16+.10*sin(uT*3.6):.30+.12*sin(uT*3.6));if(uK>.5&&hi<.5)o*=mix(1.,.92,uF);
o=o/(1.+.16*o);gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(1./2.2)),1.);}`;

export function buildLayers(H,G) {
  let U,tS,St,mode;
  U={uL:{value:new T.Vector4(0,0,1,1)},uF:{value:0},uX:{value:new T.Vector2(-9,9)},uT:{value:0},uMid:{value:5},uM:{value:0},uW:{value:0},uN:{value:H.n},tC:{},tS:{},tA:{}};const tx=(a,f)=>{const t=new T.DataTexture(a,H.n,1,T.RGBAFormat,f);t.needsUpdate=true;return t},C=new Float32Array(H.n*4),A=new Float32Array(H.n*4);St=new Uint8Array(H.n*4);
 H.L.forEach((L,li)=>L.names.forEach((n,k)=>{const i=(L.base+k)*4;let c;if(li==1){const v=(Math.sin(k*12.9898)*43758.5)%1;c=hx('#B23A30').map((x,j)=>x*(1+v*[.10,.16,.14][j]));if(/apon|tendon|tract|ligament|tarsus|Linea|arch|fascia/i.test(n)){c=hx('#E4D8C6')}
   // main direction of the muscle: fibres and pale tendon ends
   const s=L.st[k],m=L.cn[k],P=L.P;let c0=[0,0,0];for(let q=s;q<s+m;q++)for(let a=0;a<3;a++)c0[a]+=P[q*3+a]/m;const Q=[0,0,0,0,0,0];for(let q=s;q<s+m;q++){const x=P[q*3]-c0[0],y=P[q*3+1]-c0[1],z=P[q*3+2]-c0[2];Q[0]+=x*x;Q[1]+=x*y;Q[2]+=x*z;Q[3]+=y*y;Q[4]+=y*z;Q[5]+=z*z}let v0=[.3,1,.2];for(let q=0;q<24;q++){const w=[Q[0]*v0[0]+Q[1]*v0[1]+Q[2]*v0[2],Q[1]*v0[0]+Q[3]*v0[1]+Q[4]*v0[2],Q[2]*v0[0]+Q[4]*v0[1]+Q[5]*v0[2]],l=Math.hypot(...w)||1;v0=w.map(x=>x/l)}A.set(v0,i)}
  else c=hx(li==3?'#F0C62E':li==0?'#EDEBE7':(COL.find(x=>x[0].test(n))||[0,'#E8DCC4'])[1]);C.set([...c,0],i)}));
 U.tC.value=tx(C,T.FloatType);U.tA.value=tx(A,T.FloatType);U.tS.value=tS=tx(St,T.UnsignedByteType);
 H.L.forEach((L,i)=>{const m=L.m=new T.Mesh(L.g,new T.ShaderMaterial({uniforms:{...U,uK:{value:i}},vertexShader:VS,fragmentShader:FS,side:T.DoubleSide}));m.renderOrder=3-i;G.add(m)});
  function setFlags(category,p,key) {
    mode=category;
    const k=key;
    const rx=p&&p.hide&&new RegExp(p.hide);let u=0;H.L.forEach((L,li)=>L.names&&L.names.forEach((n,q)=>{let h=0;if(li>1||li==1&&rx){if(mode=='m')h=li==3||li==2&&ORGN.test(n);if(mode=='o'&&!(p&&p.show)){h=li==3&&k!='o_nerves'||li==2&&CAGE.test(n)&&!(k=='o_diaphragm'&&/Diaph/.test(n)||k=='o_vessels'&&/artery/.test(n)||p&&p.ribs&&/ rib(\.|$)/.test(n)&&!/artilage/.test(n))}if(p&&mode=='o'&&k!='o_nerves'&&!p.show&&/Humerus|Radius|Ulna$|Ulna\.|of hand|metacarpal|Scaphoid|Lunate|Triquetrum|Pisiform|Trapez|Capitate|Hamate|membrane of forearm|ollateral ligament/.test(n))h=1;if(rx&&rx.test(n))h=1}St[(L.base+q)*4+1]=h?255:0}));tS.needsUpdate=true}
  function highlight(ids) {
    for (let i=0; i<St.length; i+=4) St[i]=0;
    for (const [j,q] of ids) St[(H.L[j].base+q)*4]=255;
    tS.needsUpdate=true;
  }
  return {uniforms:U, setFlags, highlight};
}
