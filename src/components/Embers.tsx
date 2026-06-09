"use client";

import { useEffect, useRef } from "react";

type Spark = { x: number; y: number; vy: number; vx: number; r: number; life: number; max: number; hue: number };

/** Lightweight rising-ember canvas. Calm, warm, GPU-cheap, reduced-motion aware. */
export function Embers() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const sparks: Spark[] = [];
    let raf = 0;
    let running = true;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (): Spark => {
      const max = 160 + Math.random() * 220;
      return {
        x: Math.random() * w,
        y: h + 20,
        vy: -(0.25 + Math.random() * 0.7),
        vx: (Math.random() - 0.5) * 0.35,
        r: 0.6 + Math.random() * 2.1,
        life: 0,
        max,
        hue: 18 + Math.random() * 28, // orange → amber
      };
    };

    const target = () => Math.min(46, Math.floor(w / 26));

    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      while (sparks.length < target()) sparks.push(spawn());

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life++;
        s.x += s.vx + Math.sin(s.life * 0.03) * 0.2;
        s.y += s.vy;
        s.vy -= 0.0012; // gentle acceleration upward
        const t = s.life / s.max;
        if (t >= 1 || s.y < -20) {
          sparks.splice(i, 1);
          continue;
        }
        const alpha = Math.sin(t * Math.PI) * 0.8;
        ctx.beginPath();
        ctx.fillStyle = `hsla(${s.hue}, 100%, ${58 + s.r * 6}%, ${alpha})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = `hsla(${s.hue}, 100%, 60%, ${alpha})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      running = !document.hidden;
      if (running) raf = requestAnimationFrame(tick);
      else cancelAnimationFrame(raf);
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
