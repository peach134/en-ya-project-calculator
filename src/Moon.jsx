import React, { useEffect, useLayoutEffect, useRef } from 'react';

// Project a fixed set of craters onto the visible hemisphere.
let seed = 43;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const craters = Array.from({ length: 680 }, () => {
  const y = random() * 2 - 1;
  return { y, radius: Math.sqrt(1-y*y), angle: random()*Math.PI*2,
    size: .009 + random()**5 * .135, depth: .06 + random()*.24 };
});

export function drawMoon(ctx, x, y, radius, hours, rotation = 0) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(radius,radius);
  ctx.beginPath();
  ctx.arc(0,0,1,0,Math.PI*2);
  ctx.clip();
  const surface = ctx.createRadialGradient(-.62,-.65,0,0,0,1.08);
  surface.addColorStop(0,'#e1ffff');
  surface.addColorStop(.58,'#87dbe2');
  surface.addColorStop(1,'#447ea7');
  ctx.fillStyle = surface;
  ctx.fillRect(-1,-1,2,2);
  for (const c of craters) {
    const z = Math.cos(c.angle+rotation)*c.radius;
    if (z <= 0) continue;
    const u = Math.sin(c.angle+rotation)*c.radius;
    ctx.globalAlpha = c.depth * Math.min(1,z*6);
    ctx.beginPath();
    ctx.ellipse(u,c.y,c.size*z,c.size,Math.atan2(c.y,u),0,2*Math.PI);
    ctx.fillStyle='#175380';
    ctx.fill();
    ctx.lineWidth=.004;
    ctx.strokeStyle='#efffff';
    ctx.stroke();
  }
  ctx.globalAlpha=1;
  const phase = Math.min(1,hours/8);
  const shade = ctx.createRadialGradient(.5,.4,.3,.5,.4,1.65);
  shade.addColorStop(0,'#07112bfa');
  shade.addColorStop(.77-phase*.51,'#091939ee');
  shade.addColorStop(1-phase*.51,'#112e5300');
  ctx.fillStyle=shade;
  ctx.fillRect(-1,-1,2,2);
  const rim=ctx.createRadialGradient(0,0,.91,0,0,1);
  rim.addColorStop(0,'#8feeff00');
  rim.addColorStop(1,'#96edff66');
  ctx.fillStyle=rim;
  ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}

export function Moon({ hours, language }) {
  const ref = useRef(null);
  const target = useRef(hours);
  const impulse = useRef(0);
  function spin(event) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    impulse.current = 1;
    const button = event.currentTarget;
    button.animate([
      {transform:'scale(1)'},
      {transform:'scale(.94)',offset:.15},
      {transform:'scale(1.09)',offset:.48,boxShadow:'0 0 42px #70efff66'},
      {transform:'scale(1)'},
    ], {duration:1050,easing:'ease-out'});
  }
  // Paint before the browser presents the header, even if visibility callbacks are delayed.
  useLayoutEffect(() => {
    const ctx = ref.current.getContext('2d');
    drawMoon(ctx, 180, 180, 179, target.current);
  }, []);

  useEffect(() => { target.current = hours; }, [hours]);
  useEffect(() => {
    const canvas=ref.current;
    const ctx=canvas.getContext('2d');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let light=target.current, angle=0, timer;
    function frame() {
      if (!document.hidden) {
        light = reduced.matches ? target.current : light + (target.current-light)*.18;
        if (!reduced.matches) {
          angle += .0024 + impulse.current * .047;
          impulse.current *= .9;
        }
        ctx.clearRect(0,0,360,360);
        drawMoon(ctx,180,180,179,light,angle);
      }
    }
    function follow(e) {
      if (e.pointerType==='mouse' && !reduced.matches)
        canvas.style.transform='translate('+((e.clientX/innerWidth-.5)*18)+'px,'+((e.clientY/innerHeight-.5)*12)+'px)';
    }
    const observer=new IntersectionObserver(([entry])=>{
      clearInterval(timer);
      if (entry.isIntersecting) {
        timer=setInterval(frame,reduced.matches ? 500 : 50);
      }
    });
    observer.observe(canvas);
    window.addEventListener('pointermove',follow);
    return ()=>{ observer.disconnect(); clearInterval(timer); window.removeEventListener('pointermove',follow); };
  },[]);
  return <div className="lunar">
    <svg aria-hidden="true" viewBox="0 0 360 180" fill="none">
      <g transform="rotate(-18 180 90)" stroke="#82d8ee" strokeWidth=".8">
        <ellipse cx="180" cy="90" rx="162" ry="51" opacity=".34"/>
        <ellipse cx="180" cy="90" rx="130" ry="72" strokeDasharray="2 6" opacity=".42"/>
        <circle className="satellite" r="3.5" fill="#befaff"/>
      </g>
      <g fill="#cbffff">
        <path className="star" d="M66 21l2 9 9 2-9 2-2 9-2-9-9-2 9-2z"/>
        <path className="star" d="M296 106l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>
        <g className="star-dust">
          <circle cx="7" cy="73" r="1.4"/>
          <circle cx="53" cy="86" r="1.9"/>
          <circle cx="84" cy="146" r="1.5"/>
          <circle cx="103" cy="52" r="1.2"/>
          <circle cx="239" cy="10" r="1.6"/>
          <circle cx="283" cy="34" r="2"/>
          <circle cx="332" cy="75" r="1.4"/>
          <circle cx="265" cy="142" r="1.5"/>
          <circle cx="321" cy="129" r="1.8"/>
        </g>
      </g>
    </svg>
    <button type="button" onClick={spin} aria-label={language==='ru'?'Покрутить Луну':'Spin the Moon'}>
      <canvas ref={ref} width="360" height="360"/>
    </button>
  </div>;
}
