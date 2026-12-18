const viewer=document.querySelector('#halo-model');
const stage=document.querySelector('.product-stage');
const cartButton=document.querySelector('#cart-button');
const cartStatus=document.querySelector('#cart-status');
const navCart=document.querySelector('#nav-cart');
const cartCountLabel=document.querySelector('#cart-count');
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');

// One mesh travels through four sections. All camera changes come from scroll.
// Only the close-up uses a canvas larger than the screen, so the other sections
// keep the original headphone size.
const stops=[
  {turn:90,tilt:90,distance:2.5,x:0,y:12,scale:.60,bleed:1,target:[0,0,0]},
  {turn:132,tilt:85,distance:2.2,x:0,y:0,scale:.66,bleed:1,target:[0,0,0]},
  {turn:160,tilt:86,distance:2.55,x:-7,y:0,scale:.82,bleed:1.18,target:[0,-.02,.02]},
  {turn:315,tilt:88,distance:2.4,x:20,y:0,scale:.50,bleed:1,target:[0,0,0]}
];
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const mix=(a,b,t)=>a+(b-a)*t;
const easing=t=>t*t*(3-2*t);
let queued=false;
function renderFromScroll(){
  queued=false;
  if(reduceMotion.matches)return;
  const step=clamp(window.scrollY/Math.max(1,window.innerHeight),0,3);
  const index=Math.min(2,Math.floor(step));
  const t=easing(step-index);
  const a=stops[index],b=stops[index+1];
  const narrow=window.innerWidth<=700;
  const middle=window.innerWidth>700&&window.innerWidth<=1100;
  const distance=mix(a.distance,b.distance,t)*(middle?1.25:narrow?1.08:1);
  const target=a.target.map((v,i)=>mix(v,b.target[i],t));
  const bleed=mix(a.bleed,b.bleed,t);
  viewer.setAttribute('camera-orbit',`${mix(a.turn,b.turn,t).toFixed(1)}deg ${mix(a.tilt,b.tilt,t).toFixed(1)}deg ${distance.toFixed(3)}m`);
  viewer.setAttribute('camera-target',target.map(v=>`${v.toFixed(3)}m`).join(' '));
  stage.style.setProperty('--stage-bleed',bleed.toFixed(3));
  stage.style.zIndex='2';
  stage.style.setProperty('--model-x',`${(narrow?0:mix(a.x,b.x,t)).toFixed(2)}vw`);
  const mobileHeroDrop=narrow?12*(1-clamp(step,0,1)):0;
  stage.style.setProperty('--model-y',`${(mix(a.y,b.y,t)+mobileHeroDrop).toFixed(2)}vh`);
  const mobileHeroBoost=narrow?mix(1.2,1,clamp(step,0,1)):1;
  stage.style.setProperty('--model-scale',(mix(a.scale,b.scale,t)*mobileHeroBoost).toFixed(3));
  document.documentElement.style.setProperty('--scroll-step',step.toFixed(3));
  document.querySelector('.panel--experience').classList.toggle('is-active',step>.55&&step<1.6);
}
function queueRender(){if(!queued){queued=true;requestAnimationFrame(renderFromScroll)}}
window.addEventListener('scroll',queueRender,{passive:true});
window.addEventListener('resize',queueRender);
reduceMotion.addEventListener('change',queueRender);
viewer.addEventListener('load',queueRender);
viewer.addEventListener('error',()=>{document.querySelector('.model-loading span').textContent='3D model unavailable';});
queueRender();
let cartCount=0;
cartButton.addEventListener('click',async()=>{
  cartCount+=1;
  cartCountLabel.hidden=false;
  cartCountLabel.textContent=cartCount;
  navCart.setAttribute('aria-label',`Cart, ${cartCount} ${cartCount===1?'item':'items'}`);
  cartStatus.textContent=`Headphones added to cart. ${cartCount} ${cartCount===1?'item':'items'} in cart.`;
  if(!reduceMotion.matches){
    const cartRect=navCart.getBoundingClientRect();
    const destinationX=cartRect.left+cartRect.width/2;
    const destinationY=cartRect.top+cartRect.height/2;
    const startX=window.innerWidth*(window.innerWidth<=700?.52:.72);
    const startY=window.innerHeight*.49;
    const fly=document.createElement('img');
    fly.src='assets/halo-poster.png';
    fly.alt='';
    fly.className='cart-flight';
    fly.style.left=`${startX-95}px`;
    fly.style.top=`${startY-95}px`;
    document.body.append(fly);
    const animation=fly.animate([
      {transform:'translate(0,0) scale(1) rotate(0deg)',opacity:0,offset:0},
      {transform:'translate(0,-20px) scale(1) rotate(-8deg)',opacity:1,offset:.16},
      {transform:`translate(${(destinationX-startX)*.55}px,${(destinationY-startY)*.55-55}px) scale(.62) rotate(10deg)`,opacity:1,offset:.57},
      {transform:`translate(${destinationX-startX}px,${destinationY-startY}px) scale(.13) rotate(0deg)`,opacity:0,offset:1}
    ],{duration:950,easing:'cubic-bezier(.22,.75,.3,1)'});
    try{await animation.finished}catch{}
    fly.remove();
  }
  navCart.classList.remove('is-bumping');
  void navCart.offsetWidth;
  navCart.classList.add('is-bumping');
});
