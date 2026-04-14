import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ParticleWaveEffect } from '../components/ui/particle-text-effect';

export function Splash() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Smooth fade-in (delay for the content, while particle starts immediately)
    if (contentRef.current) {
      gsap.fromTo(contentRef.current,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 2, ease: "power3.out" }
      );
    }

    // Auto transition after 4 seconds
    const timer = setTimeout(() => {
      handleEnter();
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  const handleEnter = () => {
    if (isExiting) return;
    setIsExiting(true);

    // Fade out splash (opacity -> 0), Scale animation
    if (containerRef.current) {
      gsap.to(containerRef.current, {
        opacity: 0,
        scale: 1.1,
        duration: 1.5,
        ease: "power2.inOut",
        onComplete: () => {
          navigate('/command');
        }
      });
    }
  };

  return (
    <div ref={containerRef} className="relative min-h-screen w-full bg-black overflow-hidden flex items-center justify-center">
      {/* Particle Wave Background */}
      <ParticleWaveEffect />
      
      {/* Noise Overlay */}
      <div className="fixed inset-0 noise-overlay z-10 mix-blend-overlay"></div>

      {/* Content */}
      <div ref={contentRef} className="relative z-20 flex flex-col items-center justify-center text-center p-8 pointer-events-none">
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-white drop-shadow-[0_0_25px_rgba(59,130,246,0.6)] mb-4">
          AEGIS AI
        </h1>
        <p className="text-sm md:text-lg tracking-[0.4em] text-primary uppercase opacity-80 drop-shadow-[0_0_10px_rgba(59,130,246,0.4)]">
          Neural Threat Intelligence System
        </p>
      </div>
    </div>
  );
}
