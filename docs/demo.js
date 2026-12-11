// One virtual camera supplies both displays. Coordinates are relative to the
// 640-wide studio composition, including the laptop in front of the monitor.
const figure = document.querySelector('.cast-demo');
if (figure) {
  const image = figure.querySelector('img');
  const canvas = figure.querySelector('canvas');
  const controls = figure.querySelector('figcaption');
  const button = controls.querySelector('button');
  const slider = controls.querySelector('input');
  const ctx = canvas.getContext('2d');
  const duration = 9000;
  let position = 0, request = 0, start = 0, running = false;

  function polygon(points) {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.clip();
  }

  function draw() {
    const width = Math.min(1440, Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio)));
    if (canvas.width !== width) { canvas.width = width; canvas.height = Math.round(width * 2/3); }
    ctx.setTransform(canvas.width / 640,0,0,canvas.height / (640*2/3),0,0);
    ctx.clearRect(0,0,640,427);
    if (position === 0 || !image.naturalWidth) return;
    const t = (1-Math.cos(Math.PI*position))/2;
    const scale = image.naturalWidth / 640;
    const crop = [ (235+53*t)*scale, (48+24*t)*scale, (377-62*t)*scale, (199-33*t)*scale ];
    ctx.save();
    polygon([[168,46],[615,46],[615,284],[226,284],[218,234],[214,232],[168,232]]);
    ctx.drawImage(image,...crop,167,46,448,239);
    ctx.restore();
    ctx.save();
    polygon([[34,236],[215,238],[233,349],[49,363]]);
    // Subdivide the perspective map into narrow strips to preserve the skewed bezel.
    for (let i=0;i<100;i++) {
      const u=i/100, topX=34+181*u, topY=236+2*u;
      const bottomX=49+184*u, bottomY=363-14*u;
      ctx.save();
      ctx.transform(1.84,0,(bottomX-topX)/100,(bottomY-topY)/100,topX,topY);
      ctx.drawImage(image,crop[0]+crop[2]*u,crop[1],crop[2]/100,crop[3],0,0,1.15,100);
      ctx.restore();
    }
    ctx.restore();
  }
  function stop() {
    running=false;
    cancelAnimationFrame(request);
    button.classList.remove('playing');
    button.textContent=button.dataset.play;
  }
  function tick(now) {
    position=Math.min(1,(now-start)/duration);
    slider.value=String(Math.round(100*position));
    draw();
    if(position<1) request=requestAnimationFrame(tick);
    else stop();
  }
  if (ctx) image.decode().then(()=>{
    controls.hidden=false;
    button.addEventListener('click',()=>{
      if(running) { stop(); return; }
      if(position>=1) position=0;
      running=true;
      button.classList.add('playing');
      button.textContent=button.dataset.pause;
      start=performance.now()-duration*position;
      request=requestAnimationFrame(tick);
    });
    slider.addEventListener('input',()=>{
      stop(); position=Number(slider.value)/100; draw();
    });
    new ResizeObserver(draw).observe(figure);
    document.addEventListener('visibilitychange',()=>{ if(document.hidden) stop(); });
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',stop);
  }).catch(()=>{ /* The static studio photograph remains available. */ });
}
