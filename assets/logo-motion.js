(()=>{
'use strict';
const canvas=document.getElementById('animated-logo'),fallback=document.getElementById('static-logo');
if(!canvas||!fallback||!canvas.getContext||!window.Path2D)return;
const motion=matchMedia('(prefers-reduced-motion: reduce)');

const D=2.3, ink='#202226', orange='#F77516';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const H=new Path2D('M-80 -80H-2.5V-16A2.5 2.5 0 0 0 2.5 -16V-80H80V80H2.5V16A2.5 2.5 0 0 0 -2.5 16V80H-80Z');
const A=new Path2D('M0 -80L80 80H2.5V32A2.5 2.5 0 0 0 -2.5 32V80H-80Z');
const tri=new Path2D('M0 -80L80 80H-80Z');
const s1=new Path2D('M-80 0 A80 80 0 0 1 80 0Z'),s2=new Path2D('M80 0 A80 80 0 0 1 -80 0Z');
const O=new Path2D('M0 -80A80 80 0 1 1 0 80A80 80 0 1 1 0 -80Z M-2.5 -26A2.5 2.5 0 0 1 2.5 -26V26A2.5 2.5 0 0 1 -2.5 26Z');
// One continuous trajectory: down H, round the bottom, up A, around the top, diagonal through S.
const ns='http://www.w3.org/2000/svg';
const path=document.createElementNS(ns,'path');path.setAttribute('d','M288 -180 L288 195 C288 275 315 338 385 325 C455 314 488 258 488 170 L488 30 C488 -60 459 -140 382 -155 C310 -168 250 -96 198 -30 L-85 260');
const len=path.getTotalLength();
// Arc-length based motion; curve travel remains continuous. Each key point corresponds to a source-video phase.
const keys=[[0,0],[.16,0],[.34,.24],[.53,.46],[.68,.62],[.85,.76],[1.00,1],[1.09,1]];
function interp(k,t){for(let i=1;i<k.length;i++){if(t<=k[i][0]){let [a,x]=k[i-1],[b,y]=k[i];return x+(y-x)*clamp((t-a)/(b-a))}}return k.at(-1)[1]}
function point(s){return path.getPointAtLength(clamp(s,0,len))}
// Locate the exact intersections along the path, rather than using independent cut animations.
function nearest(x,y,min=0,max=len){let best=min,d=Infinity;for(let s=min;s<=max;s+=.8){let p=point(s),a=(p.x-x)**2+(p.y-y)**2;if(a<d){d=a;best=s}}return best}
const hTop=nearest(288,15,0,400),hBottom=nearest(288,175,0,400),aBottom=nearest(488,175,400,1000),aTop=nearest(488,112,400,1000),sMiddle=nearest(88,95,900,len);
function draw(c,t,header=false){const ctx=c.getContext('2d');ctx.resetTransform();ctx.fillStyle='#ffffff';ctx.fillRect(0,0,c.width,c.height);if(header){ctx.scale(c.width/776,c.height/190)}else{let sc=Math.min(c.width/1100,c.height/620);ctx.translate((c.width-776*sc)/2,(c.height-190*sc)/2);ctx.scale(sc,sc)}
 let dist=interp(keys,t)*len;ctx.fillStyle=ink;
 // S is a solid disk until the same slash crosses its center, then splits into the original SVG's exact halves.
 ctx.save();ctx.translate(88,95);let z=ease((dist-sMiddle+20)/65);if(z<=0){ctx.beginPath();ctx.arc(0,0,80,0,Math.PI*2);ctx.fill()}else{ctx.rotate(-Math.PI/4);ctx.save();ctx.translate(12*z,-2.5*z);ctx.fill(s1);ctx.restore();ctx.save();ctx.translate(-12*z,2.5*z);ctx.fill(s2);ctx.restore()}ctx.restore();
 ctx.save();ctx.translate(288,95);ctx.fill(H);let h=clamp((dist-hTop)/(hBottom-hTop));ctx.fillRect(-80,-80+160*h,160,160*(1-h));ctx.restore();
 let wobble=t<1.42?0:t>1.76?0:-.06*Math.exp(-(t-1.42)*12)*Math.sin((t-1.42)*32);ctx.save();ctx.translate(488,175);ctx.rotate(wobble);ctx.translate(0,-80);ctx.fill(A);let a=clamp((dist-aBottom)/(aTop-aBottom));ctx.save();ctx.beginPath();ctx.rect(-80,-80,160,160-64*a);ctx.clip();ctx.fill(tri);ctx.restore();ctx.restore();
 // Roll into the sloping edge of A, rebound, and settle at the original O coordinate.
 if(t>=1.1){let x;if(t<1.42)x=1080+(617.4-1080)*ease((t-1.1)/.32);else if(t<1.66)x=617.4+(697-617.4)*ease((t-1.42)/.24);else if(t<1.79)x=697+(685-697)*ease((t-1.66)/.13);else if(t<1.88)x=685+3*ease((t-1.79)/.09);else x=688;ctx.save();ctx.translate(x,95);ctx.rotate((x-688)/80);ctx.fillStyle=orange;ctx.fill(O,'evenodd');ctx.restore()}
 // Tapered sword-motion streak: sampled from that single path, not three disconnected lines.
 if(t>=.16&&t<1.07){let travel=dist;let velocity=(interp(keys,t+.008)-interp(keys,t-.008))*len/.016;let length=clamp(velocity*.10,50,155);let width=clamp(velocity/260,2.1,6.8);let p1=[],p2=[];for(let i=0;i<=60;i++){let f=i/60,s=travel-length+f*length;if(s<0||s>len)continue;let p=point(s),a=point(s-1),b=point(s+1),dx=b.x-a.x,dy=b.y-a.y,m=Math.hypot(dx,dy)||1;let w=width*Math.pow(Math.sin(Math.PI*f),.8)*(0.45+.65*f)/2;p1.push([p.x-dy/m*w,p.y+dx/m*w]);p2.push([p.x+dy/m*w,p.y-dx/m*w])}if(p1.length>1){ctx.save();ctx.globalCompositeOperation='difference';ctx.fillStyle='#fff';ctx.beginPath();[...p1,...p2.reverse()].forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();ctx.restore()}}
}

let start=0,frame=0;
function tick(now){if(motion.matches)return;if(!start)start=now;draw(canvas,((now-start)/1000)%D,true);frame=requestAnimationFrame(tick)}
function configure(){cancelAnimationFrame(frame);start=0;canvas.hidden=true;fallback.hidden=false;if(motion.matches)return;try{draw(canvas,0,true);canvas.hidden=false;fallback.hidden=true;frame=requestAnimationFrame(tick)}catch(e){canvas.hidden=true;fallback.hidden=false;console.warn('Logo animation unavailable',e)}}
configure();if(motion.addEventListener)motion.addEventListener('change',configure);else if(motion.addListener)motion.addListener(configure);
})();
