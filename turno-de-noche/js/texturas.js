'use strict';
// Texturas dibujadas con código y piezas básicas (cajas, planos)
// ================================================================ TEXTURAS
function canvasTex(w, h, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const tileTex = r => canvasTex(128,128,(g,w,h)=>{
  g.fillStyle='#2a2833';g.fillRect(0,0,w,h);g.fillStyle='#1b1a22';g.fillRect(0,0,64,64);g.fillRect(64,64,64,64);
  for(let i=0;i<300;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.25})`;g.fillRect(Math.random()*w,Math.random()*h,2,2);} }, r);
const wallTex = (r, c1='#4a4558', c2='#3a3546') => canvasTex(128,128,(g,w,h)=>{
  g.fillStyle=c1;g.fillRect(0,0,w,h);g.fillStyle=c2;g.fillRect(0,80,w,48);
  g.fillStyle='#2c2836';g.fillRect(0,78,w,3);
  for(let i=0;i<500;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.18})`;g.fillRect(Math.random()*w,Math.random()*h,2,3);} }, r);
const posterTex = (title, sub, c1, c2) => canvasTex(256,360,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='#f6f2ff';g.beginPath();g.arc(128,140,78,Math.PI,0);g.fillRect(50,140,156,130);g.fill();
  g.fillRect(28,120,26,170);g.fillRect(202,120,26,170);
  g.fillStyle='#ffe6dc';g.beginPath();g.ellipse(128,160,58,66,0,0,7);g.fill();
  g.fillStyle='#f6f2ff';g.beginPath();g.ellipse(128,108,70,32,0,0,7);g.fill();
  g.fillStyle='#a36bff';g.beginPath();g.ellipse(106,168,10,14,0,0,7);g.ellipse(150,168,10,14,0,0,7);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(109,162,4,0,7);g.arc(153,162,4,0,7);g.fill();
  g.strokeStyle='#c05080';g.lineWidth=3;g.beginPath();g.arc(128,192,10,0.2,Math.PI-0.2);g.stroke();
  g.fillStyle='#ff9ac8';g.beginPath();g.arc(92,190,8,0,7);g.arc(164,190,8,0,7);g.fill();
  g.fillStyle='#fff';g.font='bold 46px Segoe UI';g.textAlign='center';g.fillText(title,128,310);
  g.font='18px Segoe UI';g.fillText(sub,128,340);
  g.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<40;i++)g.fillRect(Math.random()*w,Math.random()*h,1,20); });
const signTex = (text, bg, fg, w=256, h=64, size=26) => canvasTex(w,h,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=`bold ${size}px Segoe UI`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2);});

const M = (color, o={}) => new THREE.MeshStandardMaterial({color, roughness:.8, ...o});
function box(w,h,d,mat,x,y,z,parent=scene){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat); m.position.set(x,y,z);
  m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
function plane(w,h,mat,x,y,z,ry=0){ const m = new THREE.Mesh(new THREE.PlaneGeometry(w,h), mat); m.position.set(x,y,z); m.rotation.y = ry; scene.add(m); return m; }

