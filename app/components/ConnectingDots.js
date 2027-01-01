"use client";

import { useEffect, useRef } from "react";

export default function ConnectingDots() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 760px)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let animationId = 0;
    let points = [];
    let lastTime = 0;

    const makePoints = () => {
      const count = width < 760 ? 17 : 34;
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
        radius: 1.2 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      makePoints();
      draw(0);
    };

    const draw = (time) => {
      if (!width || !height) return;
      context.clearRect(0, 0, width, height);
      const elapsed = Math.min(time - lastTime || 16, 40);
      lastTime = time;
      const linkDistance = width < 760 ? 112 : 150;

      if (!reducedMotion && !document.hidden) {
        points.forEach((point) => {
          point.x += point.vx * elapsed;
          point.y += point.vy * elapsed;
          if (point.x < -10 || point.x > width + 10) point.vx *= -1;
          if (point.y < -10 || point.y > height + 10) point.vy *= -1;
        });
      }

      for (let i = 0; i < points.length; i += 1) {
        const a = points[i];
        for (let j = i + 1; j < points.length; j += 1) {
          const b = points[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < linkDistance) {
            const opacity = (1 - distance / linkDistance) * 0.2;
            context.strokeStyle = `rgba(224, 207, 170, ${opacity})`;
            context.lineWidth = 0.8;
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.stroke();
          }
        }
      }

      points.forEach((point) => {
        const pulse = reducedMotion ? 1 : 0.78 + Math.sin(time * 0.0007 + point.phase) * 0.22;
        context.beginPath();
        context.arc(point.x, point.y, point.radius * pulse, 0, Math.PI * 2);
        context.fillStyle = "rgba(231, 215, 180, 0.72)";
        context.shadowColor = "rgba(231, 215, 180, 0.42)";
        context.shadowBlur = 8;
        context.fill();
      });
      context.shadowBlur = 0;

      if (!reducedMotion && !document.hidden) {
        animationId = window.requestAnimationFrame(draw);
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(animationId);
      } else if (!reducedMotion) {
        lastTime = 0;
        animationId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    if (!reducedMotion) animationId = window.requestAnimationFrame(draw);
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="vsi-connecting-dots" aria-hidden="true" />;
}
