import React, { useEffect, useRef } from 'react';
import { audioSynth } from '../utils/audioSynth';

interface WaveBackgroundProps {
  accentColor: 'orange' | 'purple' | 'emerald' | 'blue';
  isMuted: boolean;
  activeSound: string;
}

export default function WaveBackground({ accentColor, isMuted, activeSound }: WaveBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const mouseRef = useRef({ x: 0, y: 0, hover: false });

  // Map accents to hex gradients
  const colors = {
    orange: {
      primary: 'rgba(249, 115, 22, 0.08)',
      secondary: 'rgba(234, 88, 12, 0.03)',
      core: 'rgba(249, 115, 22, 0.04)',
      glow: 'rgba(249, 115, 22, 0.1)',
    },
    purple: {
      primary: 'rgba(168, 85, 247, 0.08)',
      secondary: 'rgba(147, 51, 234, 0.03)',
      core: 'rgba(168, 85, 247, 0.04)',
      glow: 'rgba(168, 85, 247, 0.1)',
    },
    emerald: {
      primary: 'rgba(16, 185, 129, 0.08)',
      secondary: 'rgba(5, 150, 105, 0.03)',
      core: 'rgba(16, 185, 129, 0.04)',
      glow: 'rgba(16, 185, 129, 0.1)',
    },
    blue: {
      primary: 'rgba(59, 130, 246, 0.08)',
      secondary: 'rgba(37, 99, 235, 0.03)',
      core: 'rgba(59, 130, 246, 0.04)',
      glow: 'rgba(59, 130, 246, 0.1)',
    },
  };

  const activeColor = colors[accentColor] || colors.orange;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high-density screens
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        width = canvas.width = entry.contentRect.width;
        height = canvas.height = entry.contentRect.height;
      }
    });
    
    resizeObserver.observe(document.body);

    let phase = 0;
    const dataArray = new Uint8Array(32);

    // Dynamic wave parameters
    const waves = [
      { amplitude: 35, speed: 0.002, frequency: 0.003, offset: 0 },
      { amplitude: 20, speed: 0.004, frequency: 0.006, offset: Math.PI / 3 },
      { amplitude: 15, speed: 0.001, frequency: 0.002, offset: Math.PI * 1.5 },
      { amplitude: 8,  speed: 0.005, frequency: 0.010, offset: Math.PI },
    ];

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.hover = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.hover = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Render ultra-soft cosmic gradient vignettes
      const ambientGlow = ctx.createRadialGradient(
        width * 0.5, height * 0.4, 0,
        width * 0.5, height * 0.4, Math.max(width, height) * 0.8
      );
      ambientGlow.addColorStop(0, 'rgba(10, 10, 12, 0)');
      ambientGlow.addColorStop(0.5, 'rgba(5, 5, 6, 0.35)');
      ambientGlow.addColorStop(1, '#050505');
      ctx.fillStyle = ambientGlow;
      ctx.fillRect(0, 0, width, height);

      // Get real audio analysis data if play state is active
      const analyser = audioSynth.getAudioAnalyser();
      let audioMultiplier = 1.0;
      let waveDistortion = 0;

      if (analyser && activeSound !== 'off') {
        analyser.getByteFrequencyData(dataArray);
        // Calculate average frequency volume
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        audioMultiplier = 1.0 + (average / 70.0); // scale waves with beats
        waveDistortion = average * 0.15;
      }

      phase += 0.01;

      // Draw background dynamic mesh grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.0035)';
      ctx.lineWidth = 1;
      const gridSize = 80;
      
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw 3D-feeling bezier string lines
      waves.forEach((wave, waveIdx) => {
        ctx.beginPath();
        ctx.lineWidth = waveIdx === 0 ? 2 : 1.2;
        
        // Alternate colors for dimensional depth
        if (waveIdx % 2 === 0) {
          ctx.strokeStyle = activeColor.primary;
        } else {
          ctx.strokeStyle = activeColor.secondary;
        }

        // Draw curves utilizing horizontal segmentations
        for (let x = 0; x < width; x += 3) {
          const relativeX = x * wave.frequency + (phase * wave.speed * 80);
          
          // Basic horizontal sine line
          let y = Math.sin(relativeX + wave.offset) * wave.amplitude * audioMultiplier;
          
          // Add spatial wave complexity
          y += Math.cos(relativeX * 1.5 - phase * 0.1) * (wave.amplitude * 0.4) * audioMultiplier;
          
          // Influence from audio visualizer peaks if active
          if (waveDistortion > 0) {
            const dataIndex = Math.floor((x / width) * dataArray.length);
            const amplitudeMod = (dataArray[dataIndex] || 0) * 0.25;
            y += Math.sin(relativeX * 3 + phase) * amplitudeMod;
          }

          // Center the wave vertically with breathing coordinates
          const centerShift = Math.sin(phase * 0.05 + waveIdx * 0.5) * 45;
          const finalY = height * 0.5 + y + centerShift;

          if (x === 0) {
            ctx.moveTo(x, finalY);
          } else {
            ctx.lineTo(x, finalY);
          }
        }
        ctx.stroke();
      });

      // Draw subtle mouse cursor halo tracking
      if (mouseRef.current.hover) {
        const { x, y } = mouseRef.current;
        const radialNode = ctx.createRadialGradient(x, y, 0, x, y, 220);
        radialNode.addColorStop(0, activeColor.core);
        radialNode.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
        radialNode.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = radialNode;
        ctx.fillRect(0, 0, width, height);

        // Minimalistic hover crosshair accent
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        // horizontal line snippet
        ctx.moveTo(x - 20, y); ctx.lineTo(x + 20, y);
        // vertical line snippet
        ctx.moveTo(x, y - 20); ctx.lineTo(x, y + 20);
        ctx.stroke();
      }

      // Draw a highly stylized glowing light focal point (sun/moon focal aura) in the upper center
      const sunGlow = ctx.createRadialGradient(
        width * 0.5, height * 0.25, 0,
        width * 0.5, height * 0.25, 280 + (audioMultiplier * 15)
      );
      sunGlow.addColorStop(0, activeColor.glow);
      sunGlow.addColorStop(0.4, 'rgba(249, 115, 22, 0.015)');
      sunGlow.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.25, 300 + (audioMultiplier * 15), 0, Math.PI * 2);
      ctx.fill();

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      resizeObserver.disconnect();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [accentColor, activeSound]);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 w-full h-full block z-0 pointer-events-none"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
