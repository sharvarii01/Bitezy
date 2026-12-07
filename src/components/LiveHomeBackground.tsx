'use client';

import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

export function LiveHomeBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const pointer = { x: width * 0.5, y: height * 0.4, active: false };

    const palette = [
      'rgba(234, 88, 12, 0.22)',
      'rgba(249, 115, 22, 0.16)',
      'rgba(59, 130, 246, 0.14)',
      'rgba(16, 185, 129, 0.14)',
      'rgba(148, 163, 184, 0.22)',
    ];

    const particleCount = Math.min(36, Math.max(18, Math.floor((width * height) / 42000)));
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: 2.2 + Math.random() * 2.5,
      color: palette[i % palette.length],
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleMouseLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    let tick = 0;

    const render = () => {
      tick += 0.008;
      ctx.clearRect(0, 0, width, height);

      // Subtle light radial washes on crisp white/slate surface
      const grad1 = ctx.createRadialGradient(
        width * (0.25 + Math.sin(tick) * 0.05),
        height * (0.22 + Math.cos(tick * 0.8) * 0.04),
        20,
        width * 0.25,
        height * 0.22,
        Math.max(width, height) * 0.45
      );
      grad1.addColorStop(0, 'rgba(255, 237, 213, 0.48)');
      grad1.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, width, height);

      const grad2 = ctx.createRadialGradient(
        width * (0.78 + Math.cos(tick * 0.7) * 0.05),
        height * (0.76 + Math.sin(tick * 0.9) * 0.04),
        20,
        width * 0.78,
        height * 0.76,
        Math.max(width, height) * 0.45
      );
      grad2.addColorStop(0, 'rgba(224, 242, 254, 0.45)');
      grad2.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural dot grid
      const spacing = 34;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      for (let gx = spacing / 2; gx < width; gx += spacing) {
        for (let gy = spacing / 2; gy < height; gy += spacing) {
          const wave = Math.sin(gx * 0.015 + tick * 2) * Math.cos(gy * 0.015 + tick * 1.5);
          const r = 1 + (wave + 1) * 0.35;
          ctx.beginPath();
          ctx.arc(gx, gy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Live drifting nodes + soft connections
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 160 && dist > 1) {
              p.x += (dx / dist) * 0.22;
              p.y += (dy / dist) * 0.22;
            }
          }

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }

        // Draw subtle connection lines
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 140) {
            ctx.strokeStyle = `rgba(203, 213, 225, ${(1 - dist / 140) * 0.45})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-white"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
