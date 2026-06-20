import { motion } from 'motion/react';
import { Sparkles, Layers, Cpu, Compass, Milestone } from 'lucide-react';

interface PhoneMockupProps {
  scaleClass: 'compact' | 'normal' | 'prominent';
  accentColor: 'orange' | 'purple' | 'emerald' | 'blue';
  showGridLines: boolean;
  videoUrl?: string;
}

export default function PhoneMockup({ scaleClass, accentColor, showGridLines, videoUrl }: PhoneMockupProps) {
  // Determine scale multiplier
  const scaleMap = {
    compact: 'scale-[0.85]',
    normal: 'scale-[1.0]',
    prominent: 'scale-[1.1]',
  };

  const accentColors = {
    orange: {
      border: 'border-orange-500/25',
      glow: 'from-orange-500/10 to-transparent',
      text: 'text-orange-500',
      gradient: 'from-orange-500 to-orange-600',
    },
    purple: {
      border: 'border-orange-500/25',
      glow: 'from-orange-500/10 to-transparent',
      text: 'text-orange-500',
      gradient: 'from-orange-500 to-orange-600',
    },
    emerald: {
      border: 'border-orange-500/25',
      glow: 'from-orange-500/10 to-transparent',
      text: 'text-orange-500',
      gradient: 'from-orange-500 to-orange-600',
    },
    blue: {
      border: 'border-orange-500/25',
      glow: 'from-orange-500/10 to-transparent',
      text: 'text-orange-500',
      gradient: 'from-orange-500 to-orange-600',
    },
  };

  const currentAccent = accentColors[accentColor];

  return (
    <div id="phone-container" className="relative flex items-center justify-center min-h-[460px] md:min-h-[520px] w-full py-10 select-none">
      {/* 1% UI/UX Minimalist Concentric Rings and Ambient Orange Highlights */}
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none">
        {/* Layer 1: Concentric Glow */}
        <div className="absolute w-[250px] h-[250px] md:w-[350px] md:h-[350px] rounded-full bg-orange-500/[0.03] blur-[60px]" />
        
        {/* Layer 2: Ultra-fine inner ring */}
        <div className="absolute w-[340px] h-[340px] md:w-[420px] md:h-[420px] rounded-full border border-white/5" />
        
        {/* Layer 3: Accent fine dashed ring */}
        <div className="absolute w-[440px] h-[440px] md:w-[540px] md:h-[540px] rounded-full border border-dashed border-orange-500/10" />
        
        {/* Layer 4: Accent fine dotted outer ring */}
        <div className="absolute w-[540px] h-[540px] md:w-[660px] md:h-[660px] rounded-full border border-dashed border-white/5" />

        {/* Dynamic Curved Path - ultra-delicate outline stroke */}
        <svg 
          className="absolute bottom-[-5%] w-[420px] md:w-[500px] text-orange-500/15" 
          viewBox="0 0 500 250" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="gradientArch" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0.25" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0.25" />
            </linearGradient>
          </defs>
          
          {/* Arch Track */}
          <path 
            d="M 50,250 A 200,200 0 0,1 450,250" 
            stroke="url(#gradientArch)" 
            strokeWidth="1.5" 
            strokeLinecap="round" 
          />
        </svg>
      </div>

      {/* Floating Samsung Ultra / Nothing Phone Hybrid Mockup */}
      <motion.div
        id="phone-frame"
        className={`relative z-10 w-[275px] h-[525px] bg-neutral-950 rounded-[24px] p-2 shadow-[0_35px_110px_rgba(0,0,0,0.16),0_12px_36px_rgba(0,0,0,0.06),inset_0_0_0_2px_rgba(255,255,255,0.2)] border border-neutral-850 transition-all duration-500 ease-out ${scaleMap[scaleClass]}`}
        animate={{
          y: [0, -12, 0],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        whileHover={{ scale: 1.02, transition: { duration: 0.3 } }}
      >
        {/* Android Punch Hole Camera cutout (Centred Symmetrical Circle) */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-black rounded-full z-30 flex items-center justify-center border border-neutral-900">
          <div className="w-1 h-1 bg-neutral-900 rounded-full"></div>
        </div>

        {/* Elegant Screen Container - Symmetrical Bezels */}
        <div className="relative w-full h-full bg-[#fcfcfc] rounded-[18px] overflow-hidden flex flex-col justify-between border border-neutral-950/70 select-none">
          {/* Edge/Glossy Glass Shine */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/30 pointer-events-none z-20"></div>

          {/* Grid lines helper if active */}
          {showGridLines && (
            <div className="absolute inset-0 grid grid-cols-6 grid-rows-12 gap-0 pointer-events-none z-20 opacity-20">
              {Array.from({ length: 72 }).map((_, i) => (
                <div key={i} className="border-b border-r border-orange-500/30"></div>
              ))}
            </div>
          )}

          {/* Internal Minimal Screen Space (Clean layout placeholder or video player) */}
          {videoUrl ? (
            <div className="relative w-full h-full bg-black overflow-hidden flex flex-col justify-between">
              {/* Actual Background Autoplaying Video */}
              <video
                key={videoUrl}
                src={videoUrl}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover z-0"
              />
              
              {/* Top Glass shine layer */}
              <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/10 pointer-events-none z-10" />

              {/* Symmetrical Android Status Bar over the video */}
              <div className="absolute top-4 left-0 right-0 px-5 flex justify-between items-center text-[9px] font-mono font-medium text-white/95 z-20 select-none drop-shadow-md">
                <span>09:41</span>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
                  <span>LTE</span>
                  <span>ef9c</span>
                </div>
              </div>

              {/* Center Playback indicator if playing or watermarked label */}
              <div className="flex-1 flex items-center justify-center relative z-20">
                <div className="absolute top-[38%] p-2 rounded-full bg-black/40 border border-white/5 backdrop-blur-xs text-orange-500 animate-pulse">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Bottom Symmetrical Label (Walkthrough active notifier) */}
              <div className="flex flex-col items-center gap-2 relative z-20 pb-5">
                <div className="px-3 py-1 bg-black/85 backdrop-blur-md text-white rounded-md text-[8px] font-mono tracking-widest uppercase flex items-center gap-1.5 border border-white/10 shadow-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                  <span>Approved Walkthrough Walk</span>
                </div>
                <div className="w-16 h-1 bg-white/40 rounded-full"></div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full pt-10 px-5 pb-5 justify-between">
              {/* Symmetrical Android Status Bar */}
              <div className="flex justify-between items-center text-[9px] font-mono font-medium text-neutral-600 tracking-wider">
                <span>09:41</span>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
                  <span>LTE</span>
                  <span>88%</span>
                </div>
              </div>

              {/* Premium Center Concept Canvas - Nothing OS dot-matrix style */}
              <div className="flex-1 flex flex-col items-center justify-center text-center px-2 py-6">
                
                {/* Minimal Dot Graphic Panel */}
                <div className="relative mb-5 flex items-center justify-center">
                  <div className="absolute -inset-4 bg-orange-500/5 rounded-full animate-pulse"></div>
                  <div className="w-13 h-13 rounded-full border border-neutral-200 bg-white/80 backdrop-blur-md flex items-center justify-center shadow-md">
                    <div className="w-8 h-8 rounded-full bg-slate-950 flex items-center justify-center text-white">
                      <span className="text-[10px] font-mono font-bold tracking-tight">PS</span>
                    </div>
                  </div>
                </div>

                {/* Central text elements */}
                <div className="space-y-1">
                  <div className="flex justify-center">
                    <span className="text-[9px] font-mono tracking-widest text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/20">
                      MOBILE WORKSPACE
                    </span>
                  </div>
                  <h4 className="text-[11px] font-display font-medium text-neutral-900 tracking-tight leading-tight uppercase pt-1">
                    Interactive Prototype
                  </h4>
                  <p className="text-[9px] font-sans text-neutral-600 leading-relaxed max-w-[150px] mx-auto font-medium">
                    Scroll and interact with live design components and user flows.
                  </p>
                </div>

                {/* Symmetrical Mini Technical Widgets (Simulating gorgeous design system components) */}
                <div className="w-full mt-6 space-y-1.5">
                  {/* Tech Widget 1 */}
                  <div className="bg-white/90 p-2 rounded-xl border border-neutral-100 flex items-center justify-between shadow-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-4 bg-slate-900 rounded-full"></div>
                      <span className="text-[8px] font-mono text-neutral-600">DESIGN SYSTEM</span>
                    </div>
                    <span className="text-[8px] font-mono text-orange-500 font-bold">ACTIVE</span>
                  </div>

                  {/* Tech Widget 2 */}
                  <div className="bg-white/90 p-2 rounded-xl border border-neutral-100 flex items-center justify-between shadow-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-4 bg-orange-500 rounded-full"></div>
                      <span className="text-[8px] font-mono text-neutral-600">USER EXPERIENCE</span>
                    </div>
                    <span className="text-[8px] font-mono text-orange-500 font-bold">OPTIMIZED</span>
                  </div>
                </div>

              </div>

              {/* Bottom Symmetrical Label (Nothing Phone Signature Label) */}
              <div className="flex flex-col items-center gap-2">
                <div className="px-3 py-1 bg-neutral-950 text-white rounded-md text-[8px] font-mono tracking-widest uppercase flex items-center gap-1.5">
                  <Sparkles className="w-2.5 h-2.5 text-orange-500" />
                  <span>{`Human-Centered Design`}</span>
                </div>
                <div className="w-16 h-1 bg-neutral-400 rounded-full"></div>
              </div>
            </div>
          )}
        </div>

         {/* --- PREMIUM PORTFOLIO FLOATING UI CARDS --- */}
         {/* Left Floating Card: UI Systems (Interaction design focus) */}
        <div className="absolute top-1/4 -left-20 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-[0_15px_30px_rgba(0,0,0,0.04)] border border-neutral-100/90 flex flex-col gap-1 w-[160px] text-left -rotate-3 hover:rotate-0 transition-transform duration-300 pointer-events-auto select-none">
          <div className="flex items-center justify-between">
            <span className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest font-bold">Core Field</span>
            <div className="p-1 rounded bg-neutral-950 text-orange-500">
              <Compass className="w-3 h-3" />
            </div>
          </div>
          <p className="text-[11px] font-display font-medium text-neutral-900 mt-1">UI Systems</p>
          <span className="text-[9px] font-sans text-neutral-600 leading-snug font-medium">
            Design systems & interaction flows
          </span>
        </div>

        {/* Right Floating Card: AI Native Build (Tech toolkit focus) */}
        <div className="absolute bottom-1/4 -right-16 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-[0_15px_30px_rgba(0,0,0,0.04)] border border-neutral-100/90 flex flex-col gap-1 w-[180px] text-left rotate-3 hover:rotate-0 transition-transform duration-300 pointer-events-auto select-none">
          <div className="flex items-center justify-between">
            <span className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest font-bold">Stack</span>
            <div className="p-1 rounded bg-neutral-950 text-orange-500">
              <Cpu className="w-3 h-3" />
            </div>
          </div>
          <p className="text-[11px] font-display font-medium text-neutral-900 mt-1">AI Native Build</p>
          <span className="text-[9px] font-sans text-neutral-600 leading-snug font-medium">
            FlutterFlow • Claude • Firebase • Figma
          </span>
        </div>
      </motion.div>
    </div>
  );
}

