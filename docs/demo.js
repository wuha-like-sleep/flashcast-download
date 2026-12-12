// One virtual camera supplies both displays. Coordinates are relative to the
// 640-wide studio composition, including the laptop in front of the monitor.
const figure = document.querySelector('.cast-demo');
if (figure) {
  const image = figure.querySelector('img');
  const canvas = figure.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 4200;
  let elapsed = 0, previousTime = null, request = 0, inView = false;

  function polygon(points) {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.clip();
  }

  function draw() {
    const width = Math.min(1440, Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio)));
    const height = Math.round(width * 2/3);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    ctx.setTransform(canvas.width / 640,0,0,canvas.height / (640*2/3),0,0);
    ctx.clearRect(0,0,640,427);
    if (elapsed === 0 || reducedMotion.matches || !image.naturalWidth) return;
    const position = elapsed / duration;
    canvas.style.opacity = String(Math.min(1, elapsed / 550));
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
  function tick(now) {
    request = 0;
    if (previousTime !== null) elapsed = Math.min(duration, elapsed + now - previousTime);
    previousTime = now;
    draw();
    if (elapsed < duration) request = requestAnimationFrame(tick);
  }

  function updatePlayback() {
    cancelAnimationFrame(request);
    previousTime = null;
    if (reducedMotion.matches) {
      draw();
    } else if (inView && !document.hidden && elapsed < duration) {
      request = requestAnimationFrame(tick);
    } else if (elapsed === duration) {
      draw();
    }
  }

  if (ctx) image.decode().then(() => {
    new ResizeObserver(draw).observe(figure);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updatePlayback();
    }).observe(figure);
    reducedMotion.addEventListener('change', updatePlayback);
    document.addEventListener('visibilitychange', updatePlayback);
  }).catch(() => { /* The original photograph is visible without animation. */ });
}
