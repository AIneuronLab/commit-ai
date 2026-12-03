/**
 * The logo's squares as physical blocks (Matter.js). They sit in the shape of the C until the box scrolls into
 * view, then fall and pile up. With a mouse, blocks can be grabbed and thrown; on a touch screen a tap kicks the
 * blocks near the finger up (the page still scrolls normally). "Rebuild" puts the logo back together.
 * The engine only runs while the box is on screen. With reduced motion the logo stays assembled until asked.
 */
import { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { CORE_BOX, LOGO_DARK } from '../brand/logoData';
import { sfx } from './sfx';

const COLORS = ['#1D63D8', '#4A8AF0', '#8DB9FF'];
type Label = { drop: string; rebuild: string; hint: string; hintTouch: string };

export function PixelPlayground({ label }: { label: Label }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ drop: () => void; rebuild: () => void } | null>(null);
  const [fallen, setFallen] = useState(false);
  const touch = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches;

  useEffect(() => {
    const el = box.current!, cv = canvas.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const { Engine, Runner, Bodies, Body, Composite, Mouse, MouseConstraint, Events } = Matter;
    const engine = Engine.create({ gravity: { x: 0, y: 1.1, scale: 0.001 } });
    const runner = Runner.create();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0, H = 0, k = 1, walls: Matter.Body[] = [], blocks: { body: Matter.Body; size: number; color: string }[] = [];
    let dropped = false, raf = 0, visible = false, lastBump = 0;

    // the logo's squares, centred in the box at scale k (logo box is 10..190 in its own units)
    const layout = () => {
      const all = [...LOGO_DARK.blocks.map(([x, y, s, , , , band]) => ({ x, y, s, color: COLORS[band] })),
        { x: CORE_BOX[0], y: CORE_BOX[1], s: CORE_BOX[2], color: '#FFFFFF' }];
      return all.map((b) => ({ x: W / 2 + (b.x + b.s / 2 - 100) * k, y: H * 0.42 + (b.y + b.s / 2 - 100) * k, s: Math.max(6, Math.round(b.s * k)), color: b.color }));
    };

    const build = () => {
      Composite.clear(engine.world, false);
      const t = 200;
      walls = [
        Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true }),
        Bodies.rectangle(-t / 2, H / 2, t, H * 4, { isStatic: true }),
        Bodies.rectangle(W + t / 2, H / 2, t, H * 4, { isStatic: true }),
      ];
      blocks = layout().map((b) => {
        // created moving, then pinned: a body created static loses its mass when released (Matter 0.20)
        const body = Bodies.rectangle(b.x, b.y, b.s, b.s, { restitution: 0.25, friction: 0.4, density: 0.002 });
        Body.setStatic(body, true);
        return { body, size: b.s, color: b.color };
      });
      Composite.add(engine.world, [...walls, ...blocks.map((b) => b.body)]);
      dropped = false;
      setFallen(false);
    };

    const drop = () => {
      if (dropped) return;
      dropped = true;
      setFallen(true);
      blocks.forEach((b, i) => {
        Body.setStatic(b.body, false);
        Body.setVelocity(b.body, { x: (Math.random() - 0.5) * 3, y: -Math.random() * 2 - (i % 3) });
        Body.setAngularVelocity(b.body, (Math.random() - 0.5) * 0.2);
      });
    };

    const size = () => {
      W = el.clientWidth; H = el.clientHeight;
      k = Math.min(H / 230, W / 260, 1.5);
      cv.width = W * dpr; cv.height = H * dpr;
      cv.setAttribute('data-pixel-ratio', String(dpr)); // so Matter maps the mouse to CSS pixels
      cv.style.width = `${W}px`; cv.style.height = `${H}px`;
      build();
    };

    const draw = () => {
      const g = cv.getContext('2d')!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      for (const b of blocks) {
        const { x, y } = b.body.position, s = b.size;
        g.save();
        g.translate(x, y);
        g.rotate(b.body.angle);
        g.fillStyle = 'rgba(2,8,22,0.6)';
        g.fillRect(-s / 2 + 3, -s / 2 + 3, s, s);   // hard pixel shadow
        g.fillStyle = b.color;
        g.fillRect(-s / 2, -s / 2, s, s);
        g.fillStyle = 'rgba(255,255,255,0.22)';
        g.fillRect(-s / 2, -s / 2, s, Math.max(2, s * 0.18)); // top light
        g.restore();
      }
    };

    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    const start = () => { if (visible) return; visible = true; Runner.run(runner, engine); loop(); };
    const stop = () => { if (!visible) return; visible = false; Runner.stop(runner); cancelAnimationFrame(raf); };

    // grab and throw with a mouse; Matter's own wheel and touch handlers are removed so the page keeps scrolling
    const mouse = Mouse.create(cv);
    const m = mouse as unknown as Record<string, EventListener>;
    cv.removeEventListener('wheel', m.mousewheel);
    cv.removeEventListener('mousewheel', m.mousewheel);
    cv.removeEventListener('DOMMouseScroll', m.mousewheel);
    cv.removeEventListener('touchstart', m.mousedown);
    cv.removeEventListener('touchmove', m.mousemove);
    cv.removeEventListener('touchend', m.mouseup);
    Mouse.setScale(mouse, { x: 1, y: 1 });
    const grab = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } });
    Composite.add(engine.world, grab);
    Events.on(grab, 'startdrag', () => { drop(); sfx.click(); });

    // a tap (touch or pen) kicks nearby blocks up
    const kick = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      drop();
      const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      blocks.forEach((b) => {
        const dx = b.body.position.x - px, dy = b.body.position.y - py, d = Math.hypot(dx, dy);
        if (d < 120) Body.setVelocity(b.body, { x: dx / 12 + (Math.random() - 0.5) * 2, y: -10 * (1 - d / 140) - 2 });
      });
      sfx.click();
    };
    cv.addEventListener('pointerdown', kick);

    Events.on(engine, 'collisionStart', (ev) => {
      const now = performance.now();
      if (now - lastBump < 70) return;
      const hit = ev.pairs.reduce((mx, p) => Math.max(mx, Math.hypot(p.bodyA.velocity.x - p.bodyB.velocity.x, p.bodyA.velocity.y - p.bodyB.velocity.y)), 0);
      if (hit > 3) { lastBump = now; sfx.bump(hit); }
    });

    size();
    draw();
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        start();
        if (!reduce && e.intersectionRatio > 0.6) setTimeout(drop, 350);
      } else stop();
    }, { threshold: [0, 0.6] });
    io.observe(el);
    let w0 = el.clientWidth;
    const ro = new ResizeObserver(() => { if (Math.abs(el.clientWidth - w0) > 40) { w0 = el.clientWidth; size(); draw(); } });
    ro.observe(el);

    api.current = { drop, rebuild: () => { build(); draw(); sfx.level(); } };
    return () => {
      io.disconnect(); ro.disconnect(); stop();
      cv.removeEventListener('pointerdown', kick);
      Mouse.clearSourceEvents(mouse);
      Engine.clear(engine);
    };
  }, []);

  return (
    <div className="w-full">
      <div ref={box} className="px-play relative h-[260px] w-full sm:h-[300px]">
        <canvas ref={canvas} className="absolute inset-0" aria-hidden="true" />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <p className="px-hud">{touch ? label.hintTouch : label.hint}</p>
        <button type="button" className="px-btn px-btn-sm px-btn-ghost" onClick={() => (fallen ? api.current?.rebuild() : api.current?.drop())}>
          {fallen ? label.rebuild : label.drop}
        </button>
      </div>
    </div>
  );
}
