"use client";

import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  z: number;
  bright: boolean;
}

function createStars(count: number, radius: number): Star[] {
  const stars: Star[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const r = radius * Math.cbrt(Math.random());
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const sinPhi = Math.sin(phi);
    stars[i] = {
      x: r * sinPhi * Math.cos(theta),
      y: r * sinPhi * Math.sin(theta),
      z: r * Math.cos(phi),
      bright: i % 5 === 0,
    };
  }
  return stars;
}

export default function StarsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const stars = createStars(2200, 1.2);
    const fovScale = 1 / Math.tan((75 * Math.PI) / 360);
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let angle = 0;
    let rafId = 0;
    let lastTime = 0;
    let reducedMotion = motionQuery.matches;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(Math.round(width * dpr), 1);
      canvas.height = Math.max(Math.round(height * dpr), 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const halfW = width * 0.5;
      const halfH = height * 0.5;
      const scale = halfH * fovScale;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        const rx = star.x * cosA + star.z * sinA;
        const rz = -star.x * sinA + star.z * cosA;
        const depth = 1 - rz;
        if (depth <= 0.08) {
          continue;
        }
        const invDepth = scale / depth;
        const sx = halfW + rx * invDepth;
        const sy = halfH - star.y * invDepth;
        if (sx < -4 || sx > width + 4 || sy < -4 || sy > height + 4) {
          continue;
        }
        const radius = Math.min(2.4, Math.max(0.45, 0.9 / depth));
        const alpha = Math.min(0.9, Math.max(0.18, 0.65 / depth));
        ctx.fillStyle = star.bright
          ? `rgba(248, 224, 240, ${alpha.toFixed(2)})`
          : `rgba(242, 114, 200, ${(alpha * 0.85).toFixed(2)})`;
        if (radius < 1.1) {
          const size = radius * 2;
          ctx.fillRect(sx - radius, sy - radius, size, size);
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (reducedMotion || document.hidden) {
        return;
      }
      if (lastTime > 0) {
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        angle += delta / 30;
      }
      lastTime = now;
      draw();
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (!rafId && !reducedMotion && !document.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleResize = () => {
      resize();
      draw();
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        stop();
        draw();
      } else {
        start();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    resize();
    draw();
    start();

    window.addEventListener("resize", handleResize);
    motionQuery.addEventListener("change", handleMotionChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      stop();
      window.removeEventListener("resize", handleResize);
      motionQuery.removeEventListener("change", handleMotionChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-[-1] pointer-events-none"
    />
  );
}
