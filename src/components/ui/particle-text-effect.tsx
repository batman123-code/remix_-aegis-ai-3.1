import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  density: number;
  color: string;
  angle: number;
  speed: number;
}

export const ParticleWaveEffect: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    const colors = ['#3B82F6', '#60A5FA', '#38BDF8']; // Blue/Cyan tones

    const initParticles = () => {
      particles = [];
      const numParticles = Math.floor((canvas.width * canvas.height) / 3000); // Reduce density
      const centerY = canvas.height / 2;
      
      for (let i = 0; i < numParticles; i++) {
        const x = Math.random() * canvas.width;
        
        // Gaussian-like distribution towards the center Y
        const u = 1 - Math.random();
        const v = Math.random();
        const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
        
        // Spread is wider at the edges, narrower in the center
        const distanceFromCenter = Math.abs(x - canvas.width / 2);
        const spreadFactor = 1 + (distanceFromCenter / canvas.width) * 2;
        
        const y = centerY + (z * 30 * spreadFactor);
        
        const size = Math.random() * 2 + 0.5;
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        particles.push({
          x,
          y,
          baseX: x,
          baseY: y,
          size,
          density: (Math.random() * 30) + 1,
          color,
          angle: Math.random() * 360,
          speed: 0.02 + Math.random() * 0.03
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Add a subtle radial gradient background
      const gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width / 1.5
      );
      gradient.addColorStop(0, 'rgba(30, 58, 138, 0.2)'); // Deep blue #1E3A8A
      gradient.addColorStop(1, '#020617');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw particles
      particles.forEach(particle => {
        // Wave motion
        particle.angle += particle.speed;
        particle.y = particle.baseY + Math.sin(particle.angle) * 15;
        particle.x = particle.baseX + Math.cos(particle.angle) * 5;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.closePath();
        
        ctx.fillStyle = particle.color;
        
        // Glow effect
        ctx.shadowBlur = 8; // Reduced glow
        ctx.shadowColor = particle.color;
        
        ctx.fill();
        
        // Reset shadow for performance
        ctx.shadowBlur = 0;
      });

      // Draw connecting lines for density in the center
      for (let i = 0; i < particles.length; i++) {
        for (let j = i; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 40) {
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(59, 130, 246, 0.2)'; // Fixed blue line color
            ctx.globalAlpha = 1 - (distance / 40);
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full bg-black overflow-hidden">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{ background: '#000000' }}
      />
      {/* Vignette overlay */}
      <div className="absolute inset-0 pointer-events-none" 
           style={{ background: 'radial-gradient(circle, transparent 50%, rgba(0,0,0,0.8) 100%)' }} />
    </div>
  );
};
