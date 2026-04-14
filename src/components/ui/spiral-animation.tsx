import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export function SpiralAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', handleResize);

    const particles: any[] = [];
    const numParticles = 400;

    for (let i = 0; i < numParticles; i++) {
      particles.push({
        angle: i * 0.15,
        radius: i * 1.5,
        speed: 0.015 + Math.random() * 0.01,
        size: Math.random() * 1.5 + 0.5,
        color: Math.random() > 0.8 ? '#8B949E' : '#58A6FF',
        alpha: Math.random()
      });
    }

    // GSAP Ticker for high-performance animation loop
    const render = () => {
      // Trail effect for smooth motion blur
      ctx.fillStyle = 'rgba(13, 17, 23, 0.08)';
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      particles.forEach((p) => {
        p.angle += p.speed;
        p.radius += 0.3;

        if (p.radius > Math.max(width, height)) {
          p.radius = 0;
        }

        const x = cx + Math.cos(p.angle) * p.radius;
        const y = cy + Math.sin(p.angle) * p.radius;

        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        
        // Add glow effect
        ctx.shadowBlur = 15;
        ctx.shadowColor = p.color;
        ctx.fill();
        
        // Reset shadow for performance
        ctx.shadowBlur = 0;
      });
    };

    gsap.ticker.add(render);

    // Initial entrance animation
    gsap.fromTo(canvas, 
      { opacity: 0, scale: 0.5, rotation: -45 }, 
      { opacity: 1, scale: 1, rotation: 0, duration: 2.5, ease: "power3.out" }
    );

    return () => {
      window.removeEventListener('resize', handleResize);
      gsap.ticker.remove(render);
      gsap.killTweensOf(canvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      style={{ background: '#0D1117' }}
    />
  );
}
