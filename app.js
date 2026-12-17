const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  menuButton.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
  nav.classList.toggle('open', !open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open'); menuButton.setAttribute('aria-expanded','false'); menuButton.setAttribute('aria-label','Open navigation');
}));

const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...nav.querySelectorAll('a')];
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
  }), {rootMargin:'-35% 0px -55% 0px'});
  sections.forEach(section => observer.observe(section));
}

// Lightweight canvas charts: source values are embedded in the report and no external chart library is required.
function drawLineChart(canvasId, values, min, max, suffix='') {
  const canvas = document.getElementById(canvasId); if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const rect = canvas.getBoundingClientRect(); const dpr = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = Math.round(rect.width*dpr); canvas.height = Math.round(rect.height*dpr); ctx.scale(dpr,dpr);
  const w=rect.width,h=rect.height,p={l:42,r:15,t:18,b:34}; const cw=w-p.l-p.r,ch=h-p.t-p.b;
  const x=i=>p.l+(i/(values.length-1))*cw, y=v=>p.t+(max-v)/(max-min)*ch;
  ctx.font='10px DM Sans, Arial'; ctx.textBaseline='middle';
  for(let i=0;i<=4;i++){
    const val=min+(max-min)*i/4, yy=y(val);
    ctx.strokeStyle='#e8ebe3';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.l,yy);ctx.lineTo(w-p.r,yy);ctx.stroke();
    ctx.fillStyle='#879286';ctx.textAlign='right';ctx.fillText(`${Number(val.toFixed(2))}${suffix}`,p.l-9,yy);
  }
  values.forEach((v,i)=>{ctx.fillStyle='#879286';ctx.textAlign='center';ctx.fillText(`Day ${i}`,x(i),h-13)});
  ctx.beginPath();values.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.strokeStyle='#58765d';ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.stroke();
  values.forEach((v,i)=>{ctx.beginPath();ctx.arc(x(i),y(v),4,0,Math.PI*2);ctx.fillStyle='#58765d';ctx.fill();ctx.strokeStyle='#fffefa';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#425c48';ctx.font='10px DM Sans, Arial';ctx.textAlign='center';ctx.fillText(String(v),x(i),y(v)-13)});
}
function renderCharts(){drawLineChart('phChart',[3.37,3.40,3.47,3.46,3.68,3.72],3.3,3.8);drawLineChart('massChart',[0,1.008,2.05,3.15,4.16,5.17],0,6);}
renderCharts();
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(renderCharts,120)});

const lightbox=document.querySelector('.lightbox');
const lightboxImage=lightbox.querySelector('img');
const lightboxCaption=lightbox.querySelector('p');
document.querySelectorAll('.gallery-item').forEach(item=>item.addEventListener('click',()=>{
  lightboxImage.src=item.dataset.full;lightboxImage.alt=item.querySelector('img').alt;lightboxCaption.textContent=item.dataset.caption;
  lightbox.showModal();
}));
lightbox.querySelector('.lightbox-close').addEventListener('click',()=>lightbox.close());
lightbox.addEventListener('click',event=>{if(event.target===lightbox)lightbox.close()});
