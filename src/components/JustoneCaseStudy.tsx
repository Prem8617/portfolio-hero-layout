import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, Play, Pause, Volume2, VolumeX, Check, Clock, Smartphone, Target, Zap, AlertCircle, Upload, Trash2
} from 'lucide-react';
import { loadVideoAsset, saveVideoAsset, clearVideoAsset } from '../utils/videoDB';

interface JustoneCaseStudyProps {
  onBack: () => void;
  onGoToSandbox?: () => void;
  videoUrl: string;
  setVideoUrl: (url: string) => void;
  videoName: string | null;
  setVideoName: (name: string | null) => void;
}

export default function JustoneCaseStudy({ 
  onBack, 
  onGoToSandbox,
  videoUrl,
  setVideoUrl,
  videoName,
  setVideoName
}: JustoneCaseStudyProps) {
  const [isEditMode] = useState<boolean>(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      return (
        searchParams.get('edit') === 'true' || 
        searchParams.get('editor') === 'true' || 
        searchParams.get('admin') === 'true'
      );
    } catch {
      return false;
    }
  });

  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // Guarantee video playback in sandboxed frames on mount or URL change
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.defaultMuted = true;
      videoRef.current.muted = isMuted;
      videoRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.warn("Autoplay was blocked or failed to load initial stream:", err);
      });
    }
  }, [videoUrl]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith('video/')) {
        const url = URL.createObjectURL(file);
        setVideoUrl(url);
        setVideoName(file.name);
        setIsPlaying(true);
        
        // Save to IndexedDB persistently so it never clears on refresh
        try {
          await saveVideoAsset(file, file.name);
        } catch (err) {
          console.error("Failed to store video walkthrough in browser storage database:", err);
        }
      } else {
        alert("Please upload a valid video file (MP4, MOV, WebM, etc.).");
      }
    }
  };

  const handleVideoError = () => {
    // Elegant fall-back error mitigation:
    // If browser experiences issues loading "/Just One App.mp4" directly (due to static hosting or 404),
    // we back up smoothly to the approved cloud CDN livestream to prevent broken rendering states.
    if (videoUrl !== "https://d8j0ntlcm91z4.cloudfront.net/user_2yreG3hlWBk2OGeKg1t3A8zZ6tI/hf_20260614_075303_547c6269-1b93-4f82-8dc4-fee649cede36.mp4" && !videoName) {
      console.warn("Local static file not found yet. Restoring approved Cloud livestream backup.");
      setVideoUrl("https://d8j0ntlcm91z4.cloudfront.net/user_2yreG3hlWBk2OGeKg1t3A8zZ6tI/hf_20260614_075303_547c6269-1b93-4f82-8dc4-fee649cede36.mp4");
    }
  };

  const triggerFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#FCFBF9] font-sans selection:bg-orange-500 selection:text-black antialiased relative flex flex-col overflow-x-hidden">
      
      {/* Cinematic Ambient Glow Background */}
      <div className="absolute inset-0 h-[100vh] z-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{
            x: [0, 40, -10, 0],
            y: [0, -25, 30, 0],
            opacity: [0.03, 0.06, 0.04, 0.03]
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[15%] left-[5%] w-[45vw] h-[45vw] rounded-full bg-orange-500 blur-[130px]" 
        />
        <motion.div 
          animate={{
            x: [0, -30, 20, 0],
            y: [0, 20, -30, 0],
            opacity: [0.03, 0.05, 0.03, 0.03]
          }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[15%] right-[5%] w-[40vw] h-[40vw] rounded-full bg-orange-600 blur-[120px]" 
        />
        <div className="absolute inset-0 bg-radial-dark-vignette opacity-80 pointer-events-none" />
      </div>

      {/* Header controls with Back to Portfolio CTA */}
      <header className="w-full border-b border-white/5 py-4 z-40 relative bg-[#050505]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
          <button
            onClick={onBack}
            id="btn-back-portfolio-slide"
            className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full hover:bg-white/5 border border-transparent hover:border-white/5 text-xs font-mono tracking-wider transition-all duration-300 font-semibold cursor-pointer text-neutral-300 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>PORTFOLIO</span>
          </button>

          <div className="flex items-center gap-2.5 text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
            <span>WALKTHROUGH</span>
          </div>
        </div>
      </header>

      {/* Main Container wrapping all sections vertically */}
      <main className="w-full flex flex-col relative z-10 flex-grow">
        
        {/* ==================== SECTION 1: DARK CINEMATIC WALKTHROUGH ==================== */}
        <section className="w-full py-10 md:py-16 flex items-center justify-center min-h-[75vh] bg-[#030305] relative overflow-hidden">
          {/* Immersive Cosmic background space with starred coordinates */}
          <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
            <div className="absolute top-[10%] left-[15%] w-[45vw] h-[45vw] rounded-full bg-orange-600/5 blur-[140px]" />
            <div className="absolute bottom-[10%] right-[15%] w-[45vw] h-[45vw] rounded-full bg-blue-600/5 blur-[160px]" />
          </div>

          <div className="max-w-7xl mx-auto px-6 md:px-12 w-full flex items-center justify-center relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-16 lg:gap-x-12 items-center w-full">
              
              {/* Left Interactive walkthrough mock video container */}
              <div className="lg:col-span-6 flex flex-col justify-center relative py-4">
                
                {/* 3D Realistic Smartphone Frame wrapping walkthrough stream */}
                <div className="relative w-full max-w-[310px] sm:max-w-[340px] mx-auto aspect-[9/18.5] rounded-[48px] overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.85)] border-[6px] border-[#1D1C28]/95 bg-[#0A0A0E] group">
                  
                  {/* Smartphone camera island pill */}
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-full z-25 flex items-center justify-center" />

                  {/* Symmetrical status bar indicators exactly matching master layout */}
                  <div className="absolute top-3 px-6 w-full flex justify-between items-center text-[10px] font-mono font-medium text-white/80 z-25 select-none pt-1">
                    <span>9:43</span>
                    <div className="flex items-center gap-1.5">
                      {/* Signal bar icons */}
                      <svg className="w-3.5 h-3.5 fill-current opacity-80" viewBox="0 0 24 24">
                        <path d="M12 3c-1.2 0-2.4.2-3.6.7L12 12l3.6-8.3c-1.2-.5-2.4-.7-3.6-.7z" />
                        <path opacity=".3" d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8z" />
                      </svg>
                      <span className="text-[7.5px] font-extrabold tracking-tight opacity-75">5G</span>
                      {/* Battery shell icon */}
                      <div className="w-5 h-2.5 border border-white/40 rounded-xs p-0.5 flex items-center">
                        <div className="h-full w-[85%] bg-white rounded-2xs" />
                      </div>
                    </div>
                  </div>

                  <video
                    key={videoUrl}
                    ref={videoRef}
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    onError={handleVideoError}
                    className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 z-0 bg-[#0A0A0E]"
                    src={videoUrl}
                  />

                  {/* Matte-glass capsule controller overlay - centered, ALWAYS visible inside the container */}
                  <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-[#09090C]/90 border border-white/10 rounded-full py-2 px-4 shadow-[0_12px_45px_rgba(0,0,0,0.8)] backdrop-blur-md">
                    <button
                      onClick={togglePlay}
                      className="p-2 rounded-full text-white hover:text-orange-500 hover:bg-white/5 transition-all cursor-pointer"
                      aria-label={isPlaying ? "Pause video" : "Play video"}
                    >
                      {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                    </button>
                    <div className="w-[1px] h-4 bg-white/10" />
                    <button
                      onClick={toggleMute}
                      className="p-2 rounded-full text-white hover:text-orange-500 hover:bg-white/5 transition-all cursor-pointer"
                      aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Tiny watermark */}
                  <div className="absolute bottom-[76px] left-1/2 -translate-x-1/2 z-10 pointer-events-none group-hover:opacity-100 opacity-60 transition-opacity whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/85 text-[7px] font-mono tracking-widest text-[#8C8F98] border border-white/10 shadow-md">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                      {videoName ? "CUSTOM UPLOAD ACTIVE" : "WALKTHROUGH STREAM"}
                    </span>
                  </div>

                </div>

                {/* Highly-crafted inline video uploader control */}
                {isEditMode && (
                  <div className="mt-8 w-full max-w-[310px] sm:max-w-[340px] mx-auto bg-neutral-950/80 border border-white/5 hover:border-orange-500/20 rounded-2xl p-4 transition-all duration-300 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-8 h-8 pointer-events-none opacity-5 bg-[linear-gradient(to_bottom,currentColor_1px,transparent_1px),linear-gradient(to_right,currentColor_1px,transparent_1px)] bg-[size:4px_4px] text-orange-500" />
                    
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-2 rounded-xl bg-orange-500/10 border border-orange-500/15 text-orange-500 shrink-0">
                          <Upload className="w-3.5 h-3.5 animate-pulse" />
                        </div>
                        <div className="text-left min-w-0">
                          <p className="text-[9px] font-mono uppercase tracking-widest text-neutral-400 font-bold leading-none">
                            {videoName ? "CUSTOM WALKTHROUGH READY" : "PORTFOLIO DEMO ENGINE"}
                          </p>
                          <p className="text-xs text-neutral-300 font-sans truncate font-medium mt-1 pr-1 max-w-[130px] sm:max-w-[150px]">
                            {videoName || "Upload custom MP4/MOV"}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-1.5 shrink-0">
                        <button
                          onClick={triggerFileSelect}
                          id="btn-upload-direct-walkthrough"
                          className="px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-400 text-black text-[9.5px] font-mono font-black uppercase tracking-wider transition-all duration-200 hover:scale-[1.03] shadow-[0_5px_15px_rgba(249,115,22,0.2)] cursor-pointer"
                        >
                          UPLOAD
                        </button>

                        {videoName && (
                          <button
                            onClick={async () => {
                              try {
                                await clearVideoAsset();
                              } catch (err) {
                                console.error(err);
                              }
                              setVideoUrl("/Just One App.mp4");
                              setVideoName("Just One App.mp4");
                            }}
                            className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-orange-500/30 text-neutral-400 hover:text-orange-500 transition-colors cursor-pointer"
                            title="Reset to original video"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

              </div>


              {/* Right side walkthrough desc and metrics */}
              <div className="lg:col-span-6 flex flex-col justify-center text-left space-y-6 lg:pl-10">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-sans font-bold tracking-tight text-white leading-[1.08] uppercase">
                  See the product. <br />
                  <span className="text-orange-500">Feel the focus.</span>
                </h1>

                <p className="text-sm text-[#8D8F98] leading-relaxed font-light">
                  Justone is built around a simple idea: one task at a time. <br /><br />
                  This walkthrough shows how reducing clutter, decisions, and distractions creates a calmer way to focus throughout the day.
                </p>

                {/* Actual architecture validation blocks */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/5">
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-mono font-bold tracking-wider uppercase text-neutral-300">REAL FLOW</div>
                    </div>
                    <p className="text-[9.5px] text-[#8D8F98] leading-snug mt-2 font-light">Experience the app exactly as designed — from onboarding to task completion.</p>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-mono font-bold tracking-wider uppercase text-neutral-300">MINIMAL UX</div>
                    </div>
                    <p className="text-[9.5px] text-[#8D8F98] leading-snug mt-2 font-light">Every interaction is intentionally quiet, focused, and distraction-free.</p>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-mono font-bold tracking-wider uppercase text-neutral-300">TRUE PRODUCT</div>
                    </div>
                    <p className="text-[9.5px] text-[#8D8F98] leading-snug mt-2 font-light">Watch the actual product walkthrough using real screens and interactions.</p>
                  </div>
                </div>

                {onGoToSandbox && (
                  <div className="pt-6">
                    <button
                      onClick={onGoToSandbox}
                      id="btn-case-study-go-to-sandbox"
                      className="group inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#ffffff]/[0.02] hover:bg-[#ffffff]/[0.05] border border-white/5 hover:border-orange-500/20 text-neutral-200 hover:text-white text-[11px] font-mono uppercase tracking-wider font-extrabold transition-all duration-300 hover:scale-[1.02] cursor-pointer shadow-xl"
                    >
                      <span>WATCH PRODUCT WALKTHROUGH ✦</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== SECTION 2: THE LIGHT MASTER CLONE ==================== */}
        <section className="w-full py-8 md:py-14 bg-[#F5F4F2] text-[#111111] relative z-25 overflow-hidden border-t border-neutral-200">
          
          {/* Faded Background Watermark Typography */}
          <div className="absolute inset-x-0 bottom-4 sm:bottom-6 md:bottom-10 z-0 flex justify-center pointer-events-none select-none">
            <span className="text-[18vw] lg:text-[230px] font-sans font-black tracking-[-0.04em] text-[#E8E6E3] leading-none opacity-90">
              JUSTONE
            </span>
          </div>

          <div className="max-w-7xl mx-auto px-6 md:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-12 items-center relative z-10">
            
            {/* Left Composition Area: Labels, Headers, Paragraphs, Pill Buttons (Column 7) */}
            <div className="lg:col-span-7 flex flex-col justify-between text-left space-y-10 md:space-y-14 z-10">
              
              {/* Small top-left label */}
              <div>
                <span className="text-[10px] md:text-sm font-mono font-medium tracking-[0.25em] text-[#8C8E99] uppercase select-all">
                  UX CASE STUDY · 2026
                </span>
              </div>

              {/* Massive Ultra-bold Heading */}
              <div className="space-y-1">
                <h2 className="text-[48px] sm:text-[68px] md:text-[84px] lg:text-[102px] xl:text-[116px] font-sans font-black tracking-[-0.035em] leading-[0.88] text-[#111111] uppercase select-all">
                  ONE TASK.<br />
                  FULL FOCUS.
                </h2>
              </div>

              {/* Supporting Statement & Black Capsule Pills */}
              <div className="space-y-8 max-w-sm md:max-w-md">
                <p className="text-sm md:text-[15px] font-sans font-light text-[#55555C] leading-relaxed select-all">
                  Designing a hyper minimal productivity app that removes mental noise and restores focus one task at a time.
                </p>

                {/* Rounded Black Pill Buttons */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {['Product Design', 'UX Strategy', 'Visual Design', 'Solo Build'].map((pill, idx) => (
                    <span 
                      key={idx} 
                      className="px-5 py-2.5 rounded-full bg-[#12131A] text-white text-xs font-sans font-medium tracking-wide shadow-xs cursor-default transition-all duration-200 hover:bg-black uppercase select-none"
                    >
                      {pill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom left caption */}
              <div className="pt-4">
                <span className="text-[10px] font-mono tracking-[0.2em] text-[#9A9A9F] uppercase select-all">
                  Scroll to explore
                </span>
              </div>

            </div>

            {/* Right Composition Area: Tilted Navy Phone (Column 5) */}
            <div className="lg:col-span-5 flex items-center justify-center lg:justify-end py-8 relative z-10">
              
              {/* Tilted Smartphone Shell with identical drop shadows & 3D tilt perspective */}
              <div className="relative w-[265px] sm:w-[290px] aspect-[9/18.5] rounded-[38px] bg-[#12111E] p-3 border-4 border-[#1B1929] shadow-[-18px_32px_65px_rgba(0,0,0,0.18)] flex flex-col justify-center items-center transform rotate-[-9.5deg] select-none z-10 transition-transform duration-500 hover:rotate-[-6deg] hover:scale-[1.03]">
                
                {/* Punch hole camera pill */}
                <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#1B1929] z-20" />

                {/* Interior display screen with dark navy aesthetic */}
                <div className="w-full h-full rounded-[28px] bg-[#12111E] relative flex flex-col justify-center items-center p-6 border border-white/[0.02]">
                  
                  {/* Glowing Concentric Circles wrapper */}
                  <div className="w-14 h-14 rounded-full bg-[#1A1828] flex items-center justify-center shadow-md">
                    <div className="w-10 h-10 rounded-full bg-[#252336] flex items-center justify-center shadow-inner">
                      {/* Crisp white checkmark */}
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>

                  {/* Core Status Message */}
                  <h3 className="text-white font-sans font-bold text-base md:text-lg tracking-wide text-center mt-6 select-text">
                    Your focus is set.
                  </h3>

                  {/* Subtext info */}
                  <p className="text-[#7C7991] font-sans font-light text-xs md:text-sm mt-1.5 text-center select-text">
                    Now go make it happen.
                  </p>

                  {/* Bottom hint statement */}
                  <div className="absolute bottom-8 left-0 right-0 text-center">
                    <span className="text-[#4D4A61] font-mono text-[9px] uppercase tracking-[0.25em] font-medium leading-none select-text">
                      Taking you there...
                    </span>
                  </div>

                </div>

              </div>

            </div>

          </div>
        </section>

        {/* ==================== SECTION 01: PROBLEM ==================== */}
        <section className="w-full py-12 md:py-18 bg-[#131316] text-[#FCFBF9] border-t border-white/5 relative overflow-hidden z-10">
          <div className="max-w-7xl mx-auto px-6 md:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Left Column: Core Typographic Message */}
            <div className="lg:col-span-6 space-y-8 text-left">
              <div>
                <span className="text-xs md:text-sm font-mono tracking-[0.25em] text-[#8C8E99] uppercase select-none">
                  01 / PROBLEM
                </span>
              </div>
              <h2 className="text-[44px] sm:text-[62px] md:text-[76px] lg:text-[84px] font-sans font-black tracking-[-0.035em] leading-[0.98] text-white select-all">
                We made productivity<br />
                feel like punishment.
              </h2>
              
              <div className="space-y-6 pt-4">
                <p className="text-base md:text-lg lg:text-xl font-sans font-light text-[#8C8E99] leading-relaxed max-w-xl select-all">
                  Most productivity apps promise to help you do more.<br />
                  They deliver a list and with it, a quiet sense of failure.
                </p>
                
                {/* Horizontal simple white divider rule */}
                <div className="w-16 border-t border-[#8C8E99]/60 pt-2" />
                
                <p className="text-base md:text-lg lg:text-xl font-sans font-light text-[#8C8E99] leading-relaxed max-w-xl select-all">
                  The more features, the more failure points.<br />
                  The more tasks, the more guilt.
                </p>
                
                <h3 className="text-xl sm:text-2xl md:text-3xl font-sans font-extrabold text-white tracking-tight pt-6 select-all">
                  What if less was the answer?
                </h3>
              </div>
            </div>

            {/* Right Column: Floating Anxiety Bubbles Canvas */}
            <div className="lg:col-span-6 relative w-full h-[480px] sm:h-[550px] lg:h-[620px] rounded-2xl overflow-hidden mt-8 lg:mt-0">
              
              {/* Scattered floating pills representation */}
              <div className="absolute inset-0 w-full h-full">
                
                {/* Pill 1: 47 unfinished tasks */}
                <div 
                  className="absolute left-[8%] top-[8%] bg-white/[0.04] border border-white/[0.05] rounded-full px-5 py-2.5 flex items-center shadow-[0_12px_30px_rgba(0,0,0,0.3)] backdrop-blur-md hover:scale-[1.03] hover:bg-white/[0.06] transition-all duration-300 pointer-events-auto"
                >
                  <div className="flex -space-x-1 mr-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-neutral-600 border border-[#131316] z-10" />
                    <div className="w-2.5 h-2.5 rounded-full bg-neutral-500 border border-[#131316] -ml-1" />
                  </div>
                  <span className="text-xs sm:text-sm text-[#94949E] font-medium tracking-wide">47 unfinished tasks</span>
                </div>

                {/* Pill 2: 3 missed deadlines */}
                <div 
                  className="absolute right-[5%] top-[5%] bg-white/[0.04] border border-white/[0.05] rounded-full px-5 py-2.5 flex items-center shadow-[0_12px_30px_rgba(0,0,0,0.3)] backdrop-blur-md hover:scale-[1.03] hover:bg-white/[0.06] transition-all duration-300 pointer-events-auto"
                >
                  <span className="text-xs sm:text-sm text-[#94949E] font-medium tracking-wide">3 missed deadlines</span>
                </div>

                {/* Pill 3: Daily streaks broken */}
                <div 
                  className="absolute right-[12%] top-[20%] bg-white/[0.04] border border-white/[0.05] rounded-full px-5 py-2.5 flex items-center shadow-[0_12px_30px_rgba(0,0,0,0.3)] backdrop-blur-md hover:scale-[1.03] hover:bg-white/[0.06] transition-all duration-300 pointer-events-auto"
                >
                  <span className="text-xs sm:text-sm text-[#94949E] font-medium tracking-wide">Daily streaks broken</span>
                </div>

                {/* Pill 4: Habit trackers abandoned */}
                <div 
                  className="absolute left-[15%] top-[30%] bg-white/[0.04] border border-white/[0.05] rounded-full px-5 py-2.5 flex items-center shadow-[0_12px_30px_rgba(0,0,0,0.3)] backdrop-blur-md hover:scale-[1.03] hover:bg-white/[0.06] transition-all duration-300 pointer-events-auto"
                >
                  <div className="flex -space-x-1 mr-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-neutral-600 border border-[#131316] z-10" />
                    <div className="w-2.5 h-2.5 rounded-full bg-neutral-500 border border-[#131316] -ml-1" />
                  </div>
                  <span className="text-xs sm:text-sm text-[#94949E] font-medium tracking-wide">Habit trackers abandoned</span>
                </div>

                {/* Pill 5: Time blocks ignored */}
                <div 
                  className="absolute right-[8%] top-[42%] bg-white/[0.04] border border-white/[0.05] rounded-full px-5 py-2.5 flex items-center shadow-[0_12px_30px_rgba(0,0,0,0.3)] backdrop-blur-md hover:scale-[1.03] hover:bg-white/[0.06] transition-all duration-300 pointer-events-auto"
                >
                  <span className="text-xs sm:text-sm text-[#94949E] font-medium tracking-wide">Time blocks ignored</span>
                </div>

                {/* Pill 6: Inbox zero — never */}
                <div 
                  className="absolute left-[5%] top-[54%] bg-white/[0.04] border border-white/[0.05] rounded-full px-5 py-2.5 flex items-center shadow-[0_12px_30px_rgba(0,0,0,0.3)] backdrop-blur-md hover:scale-[1.03] hover:bg-white/[0.06] transition-all duration-300 pointer-events-auto"
                >
                  <span className="text-xs sm:text-sm text-[#94949E] font-medium tracking-wide font-sans">Inbox zero — never</span>
                </div>

                {/* Pill 7: Goal boards collecting dust */}
                <div 
                  className="absolute right-[3%] top-[64%] bg-white/[0.04] border border-white/[0.05] rounded-full px-5 py-2.5 flex items-center shadow-[0_12px_30px_rgba(0,0,0,0.3)] backdrop-blur-md hover:scale-[1.03] hover:bg-white/[0.06] transition-all duration-300 pointer-events-auto"
                >
                  <span className="text-xs sm:text-sm text-[#94949E] font-medium tracking-wide">Goal boards collecting dust</span>
                </div>

                {/* Pill 8: Weekly reviews skipped */}
                <div 
                  className="absolute left-[24%] top-[78%] bg-white/[0.04] border border-white/[0.05] rounded-full px-5 py-2.5 flex items-center shadow-[0_12px_30px_rgba(0,0,0,0.3)] backdrop-blur-md hover:scale-[1.03] hover:bg-white/[0.06] transition-all duration-300 pointer-events-auto"
                >
                  <span className="text-xs sm:text-sm text-[#94949E] font-medium tracking-wide">Weekly reviews skipped</span>
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* ==================== SECTION 02: VISION ==================== */}
        <section className="w-full py-12 md:py-18 bg-[#F4F3F0] text-[#131215] border-t border-neutral-200 relative overflow-hidden z-10">
          <div className="max-w-7xl mx-auto px-6 md:px-12 w-full text-left space-y-8">
            
            <div>
              <span className="text-xs md:text-sm font-mono tracking-[0.25em] text-[#8C8E99] uppercase select-none">
                02 / VISION
              </span>
            </div>

            <h2 className="text-[44px] sm:text-[62px] md:text-[76px] lg:text-[88px] font-sans font-black tracking-[-0.035em] leading-[0.98] text-[#131215] select-all">
              Clarity is the product.
            </h2>
            
            <div className="space-y-4 max-w-3xl pt-4 pb-12">
              <p className="text-base sm:text-lg md:text-xl lg:text-2xl font-sans font-light text-[#55555C] leading-relaxed select-all">
                Not another task manager. Not another system.<br />
                A single, quiet commitment to what matters most today.
              </p>
            </div>

            {/* Three cards with exact copy from master blueprint */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full pt-4">
              
              {/* Card 1: Remove */}
              <div className="bg-[#EAE9E4] rounded-2xl p-8 sm:p-10 text-left space-y-4 shadow-none border-none">
                <h3 className="text-xl sm:text-2xl font-sans font-bold text-[#131215] select-all">
                  Remove
                </h3>
                <p className="text-sm sm:text-base text-[#55555C] leading-relaxed font-light select-all">
                  Strip every feature that adds cognitive weight without adding clarify or intention.
                </p>
              </div>

              {/* Card 2: Commit */}
              <div className="bg-[#EAE9E4] rounded-2xl p-8 sm:p-10 text-left space-y-4 shadow-none border-none">
                <h3 className="text-xl sm:text-2xl font-sans font-bold text-[#131215] select-all">
                  Commit
                </h3>
                <p className="text-sm sm:text-base text-[#55555C] leading-relaxed font-light select-all">
                  One task per day. The app enforces the constraint so the user doesn't have to fight it themselves.
                </p>
              </div>

              {/* Card 3: Reward */}
              <div className="bg-[#EAE9E4] rounded-2xl p-8 sm:p-10 text-left space-y-4 shadow-none border-none">
                <h3 className="text-xl sm:text-2xl font-sans font-bold text-[#131215] select-all">
                  Reward
                </h3>
                <p className="text-sm sm:text-base text-[#55555C] leading-relaxed font-light select-all">
                  Completion feels like something. Not a notification a moment of quiet, earned satisfaction.
                </p>
              </div>

            </div>

          </div>
        </section>

        {/* ==================== SECTION 03: USER PSYCHOLOGY ==================== */}
        <section className="w-full py-12 md:py-18 bg-[#131217] text-[#FCFBF9] border-t border-white/[0.04] relative overflow-hidden z-10">
          <div className="max-w-7xl mx-auto px-6 md:px-12 w-full text-left space-y-16">
            
            <div>
              <span className="text-xs md:text-sm font-mono tracking-[0.25em] text-[#8C8E99] uppercase select-none">
                03 / USER PSYCHOLOGY
              </span>
              <h2 className="text-[44px] sm:text-[62px] font-sans font-bold tracking-[-0.035em] leading-none text-white select-all mt-6">
                Who feels this?
              </h2>
            </div>

            {/* 4 horizontal cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
              
              {/* CARD 01 */}
              <div className="bg-[#1F1D26] border border-white/[0.03] rounded-2xl p-8 text-left flex flex-col justify-start min-h-[310px] shadow-[0_12px_24px_rgba(0,0,0,0.15)]">
                <span className="text-3xl mb-8 block select-all">⚡</span>
                <h3 className="text-[17px] font-semibold text-white tracking-tight mb-4 select-all">
                  The Overwhelmed Professional
                </h3>
                <p className="text-[14px] text-[#8C8A9E] leading-[1.65] font-light select-all">
                  Has 60 tabs open,<br />
                  3 task apps, and feels<br />
                  behind on everything.
                </p>
              </div>

              {/* CARD 02 */}
              <div className="bg-[#1F1D26] border border-white/[0.03] rounded-2xl p-8 text-left flex flex-col justify-start min-h-[310px] shadow-[0_12px_24px_rgba(0,0,0,0.15)]">
                <span className="text-3xl mb-8 block select-all">🎨</span>
                <h3 className="text-[17px] font-semibold text-white tracking-tight mb-4 select-all">
                  The Distracted Creator
                </h3>
                <p className="text-[14px] text-[#8C8A9E] leading-[1.65] font-light select-all">
                  Needs deep work time<br />
                  but gets pulled into<br />
                  busywork all day.
                </p>
              </div>

              {/* CARD 03 */}
              <div className="bg-[#1F1D26] border border-white/[0.03] rounded-2xl p-8 text-left flex flex-col justify-start min-h-[310px] shadow-[0_12px_24px_rgba(0,0,0,0.15)]">
                <span className="text-3xl mb-8 block select-all">🧠</span>
                <h3 className="text-[17px] font-semibold text-white tracking-tight mb-4 select-all">
                  The ADHD User
                </h3>
                <p className="text-[14px] text-[#8C8A9E] leading-[1.65] font-light select-all">
                  Traditional to do lists<br />
                  amplify anxiety instead<br />
                  of reducing it.
                </p>
              </div>

              {/* CARD 04 */}
              <div className="bg-[#1F1D26] border border-white/[0.03] rounded-2xl p-8 text-left flex flex-col justify-start min-h-[310px] shadow-[0_12px_24px_rgba(0,0,0,0.15)]">
                <span className="text-3xl mb-8 block select-all">🥱</span>
                <h3 className="text-[17px] font-semibold text-white tracking-tight mb-4 select-all">
                  The Burned Out Planner
                </h3>
                <p className="text-[14px] text-[#8C8A9E] leading-[1.65] font-light select-all">
                  Has tried every system.<br />
                  Wants something that<br />
                  just works, quietly.
                </p>
              </div>

            </div>

            {/* BOTTOM INSIGHT TEXT */}
            <div className="pt-8">
              <p className="text-base sm:text-lg md:text-[20px] font-sans font-light text-[#9593A5] leading-relaxed max-w-4xl select-all">
                The insight: these users don't need more tools. They need permission to focus on less.
              </p>
            </div>

          </div>
        </section>

        {/* ==================== SECTION 04: DESIGN STRATEGY ==================== */}
        <section className="w-full py-12 md:py-18 bg-[#F5F4F2] text-[#111111] border-t border-neutral-200/60 relative overflow-hidden z-10">
          <div className="max-w-7xl mx-auto px-6 md:px-12 w-full text-left space-y-16">
            
            <div>
              <span className="text-xs md:text-sm font-mono tracking-[0.25em] text-[#8C8E99] uppercase select-none">
                04 / DESIGN STRATEGY
              </span>
              <h2 className="text-[44px] sm:text-[62px] font-sans font-bold tracking-[-0.035em] leading-[1.1] text-[#121212] select-all mt-6 max-w-4xl">
                Subtract until<br />nothing is left to remove.
              </h2>
            </div>

            {/* Side-by-side equal-column cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
              
              {/* LEFT CARD: What we removed */}
              <div className="bg-[#E5E3DF] rounded-3xl p-10 md:p-12 text-left flex flex-col justify-start min-h-[360px]">
                <h3 className="text-[17px] font-sans font-bold text-[#55555C] tracking-tight mb-8 select-all">
                  What we removed
                </h3>
                <ul className="space-y-4 text-[15px] sm:text-[16px] text-[#55555C] font-light leading-relaxed select-all">
                  <li>— Multiple tasks per day</li>
                  <li>— Habit tracking</li>
                  <li>— Productivity scores</li>
                  <li>— Notification pressure</li>
                  <li>— Progress dashboards</li>
                  <li>— Collaboration features</li>
                </ul>
              </div>

              {/* RIGHT CARD: What remains */}
              <div className="bg-[#131217] rounded-3xl p-10 md:p-12 text-left flex flex-col justify-start min-h-[360px] shadow-[0_12px_24px_rgba(0,0,0,0.12)]">
                <h3 className="text-[17px] font-sans font-bold text-[#8E8C9D] tracking-tight mb-8 select-all">
                  What remains
                </h3>
                <ul className="space-y-4 text-[15px] sm:text-[16px] text-[#FCFBF9] font-light leading-relaxed select-all">
                  <li>→ One task, chosen with intention</li>
                  <li>→ Quiet, calm interface</li>
                  <li>→ A moment of completion</li>
                  <li>→ Clean restart each day</li>
                </ul>
              </div>

            </div>

          </div>
        </section>

        {/* ==================== SECTION 05: USER FLOW ==================== */}
        <section className="w-full py-12 md:py-18 bg-[#131217] text-[#FCFBF9] border-t border-white/[0.04] relative overflow-hidden z-10">
          <div className="max-w-7xl mx-auto px-6 md:px-12 w-full text-left space-y-20">
            
            <div>
              <span className="text-xs md:text-sm font-mono tracking-[0.25em] text-[#8C8E99] uppercase select-none">
                05 / CORE EXPERIENCE
              </span>
              <h2 className="text-[44px] sm:text-[62px] font-sans font-bold tracking-[-0.035em] leading-none text-white select-all mt-6">
                Seven screens.<br />One journey.
              </h2>
            </div>

            {/* Horizontal flow sequence */}
            <div className="w-full overflow-x-auto pb-8 scrollbar-none">
              <div className="flex items-center justify-between w-full min-w-[960px] px-4">
                
                {/* Step 1 */}
                <div className="flex flex-col items-center text-center w-28 flex-shrink-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FCFBF9] flex items-center justify-center text-[#131217] text-lg sm:text-2xl font-bold font-sans shadow-[0_8px_20px_rgba(0,0,0,0.15)] select-none">
                    1
                  </div>
                  <h4 className="text-[15px] sm:text-[17px] font-sans font-bold text-white tracking-tight mt-6 select-all">
                    Splash
                  </h4>
                  <p className="text-[13px] sm:text-[14px] text-[#8C8A9E] font-light mt-1 select-all">
                    Brand entry
                  </p>
                </div>

                {/* Arrow */}
                <div className="text-[#3F3E4D] text-lg sm:text-2xl font-light select-none pb-12">
                  →
                </div>

                {/* Step 2 */}
                <div className="flex flex-col items-center text-center w-28 flex-shrink-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FCFBF9] flex items-center justify-center text-[#131217] text-lg sm:text-2xl font-bold font-sans shadow-[0_8px_20px_rgba(0,0,0,0.15)] select-none">
                    2
                  </div>
                  <h4 className="text-[15px] sm:text-[17px] font-sans font-bold text-white tracking-tight mt-6 select-all">
                    Onboard
                  </h4>
                  <p className="text-[13px] sm:text-[14px] text-[#8C8A9E] font-light mt-1 select-all">
                    3 screens
                  </p>
                </div>

                {/* Arrow */}
                <div className="text-[#3F3E4D] text-lg sm:text-2xl font-light select-none pb-12">
                  →
                </div>

                {/* Step 3 */}
                <div className="flex flex-col items-center text-center w-28 flex-shrink-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FCFBF9] flex items-center justify-center text-[#131217] text-lg sm:text-2xl font-bold font-sans shadow-[0_8px_20px_rgba(0,0,0,0.15)] select-none">
                    3
                  </div>
                  <h4 className="text-[15px] sm:text-[17px] font-sans font-bold text-white tracking-tight mt-6 select-all">
                    Sign Up
                  </h4>
                  <p className="text-[13px] sm:text-[14px] text-[#8C8A9E] font-light mt-1 select-all">
                    Account
                  </p>
                </div>

                {/* Arrow */}
                <div className="text-[#3F3E4D] text-lg sm:text-2xl font-light select-none pb-12">
                  →
                </div>

                {/* Step 4 */}
                <div className="flex flex-col items-center text-center w-28 flex-shrink-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FCFBF9] flex items-center justify-center text-[#131217] text-lg sm:text-2xl font-bold font-sans shadow-[0_8px_20px_rgba(0,0,0,0.15)] select-none">
                    4
                  </div>
                  <h4 className="text-[15px] sm:text-[17px] font-sans font-bold text-white tracking-tight mt-6 select-all">
                    Home
                  </h4>
                  <p className="text-[13px] sm:text-[14px] text-[#8C8A9E] font-light mt-1 select-all">
                    Empty state
                  </p>
                </div>

                {/* Arrow */}
                <div className="text-[#3F3E4D] text-lg sm:text-2xl font-light select-none pb-12">
                  →
                </div>

                {/* Step 5 */}
                <div className="flex flex-col items-center text-center w-28 flex-shrink-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FCFBF9] flex items-center justify-center text-[#131217] text-lg sm:text-2xl font-bold font-sans shadow-[0_8px_20px_rgba(0,0,0,0.15)] select-none">
                    5
                  </div>
                  <h4 className="text-[15px] sm:text-[17px] font-sans font-bold text-white tracking-tight mt-6 select-all">
                    Add Task
                  </h4>
                  <p className="text-[13px] sm:text-[14px] text-[#8C8A9E] font-light mt-1 select-all">
                    The commit
                  </p>
                </div>

                {/* Arrow */}
                <div className="text-[#3F3E4D] text-lg sm:text-2xl font-light select-none pb-12">
                  →
                </div>

                {/* Step 6 */}
                <div className="flex flex-col items-center text-center w-28 flex-shrink-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FCFBF9] flex items-center justify-center text-[#131217] text-lg sm:text-2xl font-bold font-sans shadow-[0_8px_20px_rgba(0,0,0,0.15)] select-none">
                    6
                  </div>
                  <h4 className="text-[15px] sm:text-[17px] font-sans font-bold text-white tracking-tight mt-6 select-all">
                    Focus Set
                  </h4>
                  <p className="text-[13px] sm:text-[14px] text-[#8C8A9E] font-light mt-1 select-all">
                    Confirmation
                  </p>
                </div>

                {/* Arrow */}
                <div className="text-[#3F3E4D] text-lg sm:text-2xl font-light select-none pb-12">
                  →
                </div>

                {/* Step 7 */}
                <div className="flex flex-col items-center text-center w-28 flex-shrink-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FCFBF9] flex items-center justify-center text-[#131217] text-lg sm:text-2xl font-bold font-sans shadow-[0_8px_20px_rgba(0,0,0,0.15)] select-none">
                    7
                  </div>
                  <h4 className="text-[15px] sm:text-[17px] font-sans font-bold text-white tracking-tight mt-6 select-all">
                    Done
                  </h4>
                  <p className="text-[13px] sm:text-[14px] text-[#8C8A9E] font-light mt-1 select-all">
                    Completion
                  </p>
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* ==================== SECTION 06: ONBOARDING ==================== */}
        <section className="w-full py-12 md:py-18 bg-[#F5F4F2] text-[#111111] border-t border-neutral-200/60 relative overflow-hidden z-10">
          <div className="max-w-7xl mx-auto px-6 md:px-12 w-full text-left space-y-16">
            
            <div>
              <span className="text-xs md:text-sm font-mono tracking-[0.25em] text-[#8C8E99] uppercase select-none">
                06 / ONBOARDING
              </span>
              <h2 className="text-[44px] sm:text-[62px] font-sans font-bold tracking-[-0.035em] leading-[1.1] text-[#121212] select-all mt-6 max-w-4xl">
                Three screens.<br />No wasted words.
              </h2>
            </div>

            {/* Three beautifully layout-exact mock onboarding devices side-by-side */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 w-full pt-8">
              
              {/* OB1 SCREEN */}
              <div className="flex flex-col items-start space-y-8 w-full">
                {/* Phone mockup */}
                <div className="w-full max-w-[310px] aspect-[9/18] rounded-[48px] bg-white border-[#131217] border-[10px] sm:border-[12px] p-6 flex flex-col justify-between shadow-[0_16px_36px_rgba(0,0,0,0.05)] relative mx-auto md:mx-0 select-none">
                  {/* Skip button top right */}
                  <div className="flex justify-end w-full">
                    <span className="text-[12px] font-medium text-[#A1A0AE] cursor-pointer">Skip</span>
                  </div>
                  
                  {/* Content area */}
                  <div className="flex flex-col items-center text-center px-2">
                    {/* Circle outer */}
                    <div className="w-20 h-20 rounded-full bg-[#F5F4F2] flex items-center justify-center mb-8">
                      <div className="w-12 h-12 rounded-full bg-[#131217] flex items-center justify-center text-white text-[16px] font-bold">
                        1
                      </div>
                    </div>
                    
                    {/* Title */}
                    <h4 className="text-[21px] font-bold text-[#131217] tracking-tight leading-tight mb-3">
                      One task<br />at a time
                    </h4>
                    
                    {/* Paragraph */}
                    <p className="text-[11.5px] text-[#8E8C9D] leading-[1.65] font-light min-h-[56px]">
                      Stop juggling everything. Focal helps you commit to just one thing that matters most.
                    </p>
                  </div>

                  {/* Dot Indicators */}
                  <div className="flex justify-center items-center gap-2 mt-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#131217]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E5E3DF]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E5E3DF]" />
                  </div>

                  {/* Button at the bottom */}
                  <div className="w-full mt-6">
                    <button className="w-full bg-[#131217] text-white text-[12px] font-semibold py-3.5 rounded-2xl text-center flex items-center justify-center gap-1.5 hover:bg-[#25232F] transition-all">
                      <span>Next</span>
                      <span>➔</span>
                    </button>
                  </div>
                </div>

                {/* Caption beneath */}
                <div className="text-left w-full px-2">
                  <h5 className="text-[15px] sm:text-[16px] font-bold text-[#131217] tracking-tight mb-2">
                    OB1 · One Task at a Time
                  </h5>
                  <p className="text-[13px] sm:text-[14px] text-[#8C8A9E] font-light leading-relaxed">
                    The number ‘1’ is the entire visual. Intention made visible.
                  </p>
                </div>
              </div>

              {/* OB2 SCREEN */}
              <div className="flex flex-col items-start space-y-8 w-full">
                {/* Phone mockup */}
                <div className="w-full max-w-[310px] aspect-[9/18] rounded-[48px] bg-white border-[#131217] border-[10px] sm:border-[12px] p-6 flex flex-col justify-between shadow-[0_16px_36px_rgba(0,0,0,0.05)] relative mx-auto md:mx-0 select-none">
                  {/* Skip button top right */}
                  <div className="flex justify-end w-full">
                    <span className="text-[12px] font-medium text-[#A1A0AE] cursor-pointer">Skip</span>
                  </div>
                  
                  {/* Content area */}
                  <div className="flex flex-col items-center text-center px-2">
                    {/* Circle outer */}
                    <div className="w-20 h-20 rounded-full bg-[#F5F4F2] flex items-center justify-center mb-8">
                      <span className="text-3xl text-yellow-500 font-bold">⚡</span>
                    </div>
                    
                    {/* Title */}
                    <h4 className="text-[21px] font-bold text-[#131217] tracking-tight leading-tight mb-3">
                      Stay focused,<br />stay sharp
                    </h4>
                    
                    {/* Paragraph */}
                    <p className="text-[11.5px] text-[#8E8C9D] leading-[1.65] font-light min-h-[56px]">
                      No distractions, no long lists. Just you and your most important task right now.
                    </p>
                  </div>

                  {/* Dot Indicators */}
                  <div className="flex justify-center items-center gap-2 mt-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E5E3DF]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#131217]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E5E3DF]" />
                  </div>

                  {/* Button at the bottom */}
                  <div className="w-full mt-6">
                    <button className="w-full bg-[#131217] text-white text-[12px] font-semibold py-3.5 rounded-2xl text-center flex items-center justify-center gap-1.5 hover:bg-[#25232F] transition-all">
                      <span>Next</span>
                      <span>➔</span>
                    </button>
                  </div>
                </div>

                {/* Caption beneath */}
                <div className="text-left w-full px-2">
                  <h5 className="text-[15px] sm:text-[16px] font-bold text-[#131217] tracking-tight mb-2">
                    OB2 · Stay Focused, Stay Sharp
                  </h5>
                  <p className="text-[13px] sm:text-[14px] text-[#8C8A9E] font-light leading-relaxed">
                    Lightning bolt energy through focus, not exhaustion.
                  </p>
                </div>
              </div>

              {/* OB3 SCREEN */}
              <div className="flex flex-col items-start space-y-8 w-full">
                {/* Phone mockup */}
                <div className="w-full max-w-[310px] aspect-[9/18] rounded-[48px] bg-white border-[#131217] border-[10px] sm:border-[12px] p-6 flex flex-col justify-between shadow-[0_16px_36px_rgba(0,0,0,0.05)] relative mx-auto md:mx-0 select-none">
                  {/* Skip button top right */}
                  <div className="flex justify-end w-full">
                    <span className="text-[12px] font-medium text-[#A1A0AE] cursor-pointer">Skip</span>
                  </div>
                  
                  {/* Content area */}
                  <div className="flex flex-col items-center text-center px-2">
                    {/* Circle outer */}
                    <div className="w-20 h-20 rounded-full bg-[#F5F4F2] flex items-center justify-center mb-8">
                      <span className="text-[#131217] text-2xl font-black">✓</span>
                    </div>
                    
                    {/* Title */}
                    <h4 className="text-[21px] font-bold text-[#131217] tracking-tight leading-tight mb-3">
                      Feel the win<br />every day
                    </h4>
                    
                    {/* Paragraph */}
                    <p className="text-[11.5px] text-[#8E8C9D] leading-[1.65] font-light min-h-[56px]">
                      Every completed task is a win. Build the habit of finishing what you start.
                    </p>
                  </div>

                  {/* Dot Indicators */}
                  <div className="flex justify-center items-center gap-2 mt-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E5E3DF]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E5E3DF]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#131217]" />
                  </div>

                  {/* Button at the bottom */}
                  <div className="w-full mt-6">
                    <button className="w-full bg-[#131217] text-white text-[12px] font-semibold py-3.5 rounded-2xl text-center flex items-center justify-center gap-1.5 hover:bg-[#25232F] transition-all">
                      <span>Get Started</span>
                      <span>➔</span>
                    </button>
                  </div>
                </div>

                {/* Caption beneath */}
                <div className="text-left w-full px-2">
                  <h5 className="text-[15px] sm:text-[16px] font-bold text-[#131217] tracking-tight mb-2">
                    OB3 · Feel the Win Every Day
                  </h5>
                  <p className="text-[13px] sm:text-[14px] text-[#8C8A9E] font-light leading-relaxed">
                    The checkmark mirrors the Focus Set screen same satisfaction loop.
                  </p>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* ==================== SECTION 07: EMPTY STATE ==================== */}
        <section className="w-full py-14 md:py-20 bg-[#14151D] text-[#FCFBF9] border-t border-white/[0.04] relative overflow-hidden z-10 font-sans">
          <div className="max-w-7xl mx-auto px-6 md:px-12 w-full text-left space-y-24">
            
            <div className="space-y-4">
              <span className="text-xs sm:text-sm font-mono tracking-[0.25em] text-[#7E808C] uppercase select-none">
                07 / EMPTY STATE
              </span>
              <h2 className="text-[48px] sm:text-[68px] lg:text-[78px] font-sans font-extrabold tracking-[-0.04em] leading-[1.05] text-white select-all mt-6 max-w-4xl">
                Empty isn't broken.<br />It's an invitation.
              </h2>
            </div>

            {/* 2-column layout: Left Phone, Right stacked cards */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start pt-8 w-full">
              
              {/* LEFT: Smartphone mockup container */}
              <div className="lg:col-span-5 flex justify-start w-full">
                <div className="w-full max-w-[325px] aspect-[375/812] rounded-[52px] bg-[#121118] border-[#222430] border-[12px] p-0.5 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.85)] relative overflow-hidden select-none">
                  
                  {/* High-fidelity pure CSS phone screen matching reference */}
                  <div className="w-full h-full bg-white relative rounded-[38px] overflow-hidden flex flex-col justify-between p-6 pt-8 pb-7 font-sans text-left">
                    
                    {/* Status bar */}
                    <div className="w-full flex justify-between items-center text-[10px] font-bold text-slate-900 px-1 pt-1 select-none">
                      <span>9:41</span>
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-2 border border-slate-900/30 rounded-[3px] flex items-center p-0.5">
                          <div className="h-full w-3/4 bg-slate-900 rounded-[1px]" />
                        </div>
                      </div>
                    </div>

                    {/* Header Row */}
                    <div className="flex justify-between items-center mt-5 px-1">
                      <span className="text-[17px] font-extrabold tracking-[-0.03em] text-slate-900 font-sans">justone</span>
                      <div className="w-6 h-6 rounded-full bg-[#EFEFF1] flex items-center justify-center font-bold text-[10px] text-slate-800">
                        P
                      </div>
                    </div>

                    {/* Greeting Box */}
                    <div className="mt-5 px-1">
                      <h3 className="text-[16px] font-bold text-slate-950 leading-tight">
                        Good morning, Prem 👋
                      </h3>
                      <p className="text-[11px] text-[#8C8E99] font-normal mt-0.5">
                        Here's your focus for today.
                      </p>
                    </div>

                    {/* Thin subtle divider line */}
                    <div className="w-full h-[1px] bg-slate-100 my-4" />

                    {/* Center Empty State Circle Content */}
                    <div className="flex flex-col items-center justify-center text-center my-auto py-6">
                      <div className="w-12 h-12 rounded-full bg-[#F3F4F6] flex items-center justify-center mb-4">
                        <div className="w-6 h-6 rounded-full border-[3px] border-slate-400" />
                      </div>
                      <h4 className="text-[14px] font-bold text-slate-900 tracking-tight leading-tight">No task yet.</h4>
                      <p className="text-[10px] text-slate-400 font-light mt-1 max-w-[150px] leading-normal">What will you focus on today?</p>
                    </div>

                    {/* Bottom CTA Pill Button */}
                    <div className="w-full px-1">
                      <div className="w-full py-3 bg-[#1A1926] rounded-xl text-center text-white text-[11.5px] font-semibold tracking-wide shadow-xs">
                        + Add Task
                      </div>
                    </div>

                  </div>

                </div>
              </div>

              {/* RIGHT: Stacked Cards */}
              <div className="lg:col-span-7 flex flex-col gap-6 w-full lg:mt-2">
                
                {/* Card 01 */}
                <div className="bg-[#1E1F29] rounded-[24px] p-8 md:p-10 text-left border border-white/[0.015] shadow-[0_12px_45px_rgba(0,0,0,0.3)]">
                  <h3 className="text-[18px] sm:text-[19px] font-sans font-bold text-white tracking-tight mb-3">
                    No pressure language
                  </h3>
                  <p className="text-[14px] sm:text-[15px] text-[#A1A3B0] font-light leading-relaxed">
                    “What will you focus on today?” vs<br />
                    “Add your first task” — a question feels like choice, not obligation.
                  </p>
                </div>

                {/* Card 02 */}
                <div className="bg-[#1E1F29] rounded-[24px] p-8 md:p-10 text-left border border-white/[0.015] shadow-[0_12px_45px_rgba(0,0,0,0.3)]">
                  <h3 className="text-[18px] sm:text-[19px] font-sans font-bold text-white tracking-tight mb-3">
                    Minimal empty state
                  </h3>
                  <p className="text-[14px] sm:text-[15px] text-[#A1A3B0] font-light leading-relaxed">
                    No illustration overload.<br />
                    No shame. No productivity metric.<br />
                    Just an open circle and a question.
                  </p>
                </div>

                {/* Card 03 */}
                <div className="bg-[#1E1F29] rounded-[24px] p-8 md:p-10 text-left border border-white/[0.015] shadow-[0_12px_45px_rgba(0,0,0,0.3)]">
                  <h3 className="text-[18px] sm:text-[19px] font-sans font-bold text-white tracking-tight mb-3">
                    One CTA only
                  </h3>
                  <p className="text-[14px] sm:text-[15px] text-[#A1A3B0] font-light leading-relaxed">
                    A single dark button. No secondary actions, no distractions. The path forward is always clear.
                  </p>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* ==================== SECTION 08: CORE SCREENS ==================== */}
        <section className="w-full py-14 md:py-20 bg-[#F5F4F2] text-[#14151D] border-t border-neutral-200 relative overflow-hidden z-10 font-sans">
          <div className="max-w-7xl mx-auto px-6 md:px-12 w-full text-left space-y-20">
            
            <div className="space-y-4">
              <span className="text-xs sm:text-sm font-mono tracking-[0.25em] text-[#7E808C] uppercase select-none">
                08 / CORE SCREENS
              </span>
              <h2 className="text-[48px] sm:text-[68px] lg:text-[78px] font-sans font-extrabold tracking-[-0.04em] leading-[1.05] text-[#14151D] select-all mt-6 max-w-4xl">
                The full experience.
              </h2>
            </div>

            {/* Horizontal Layout of 5 smartphone mockups */}
            <div className="w-full flex flex-wrap lg:flex-nowrap justify-center items-center gap-8 lg:gap-3 xl:gap-5 pt-8">
              
              {/* PHONE 01: Add Task */}
              <div className="flex flex-col items-center w-[185px] xl:w-[200px] shrink-0">
                <div className="w-full aspect-[375/812] rounded-[34px] bg-[#121118] border-[#222430] border-[9px] p-0.5 shadow-[0_20px_50px_rgba(0,0,0,0.12)] relative overflow-hidden select-none mb-6">
                  
                  {/* Inner screen content */}
                  <div className="w-full h-full bg-white relative rounded-[26px] overflow-hidden flex flex-col justify-between p-4 pt-6 pb-5 font-sans text-left">
                    
                    {/* Status bar */}
                    <div className="w-full flex justify-between items-center text-[10px] font-bold text-slate-900 px-1 select-none">
                      <span>9:41</span>
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-2 border border-slate-900/30 rounded-[3px] flex items-center p-0.5">
                          <div className="h-full w-3/4 bg-slate-900 rounded-[1px]" />
                        </div>
                      </div>
                    </div>

                    {/* Back Arrow */}
                    <div className="mt-4 px-1">
                      <svg className="w-4 h-4 text-slate-900 cursor-pointer" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                      </svg>
                    </div>

                    {/* Headline */}
                    <div className="mt-4 px-1">
                      <h3 className="text-[14.5px] font-extrabold text-slate-900 tracking-tight leading-[1.2]">
                        What's your<br />one task today?
                      </h3>
                    </div>

                    {/* Input card */}
                    <div className="mt-4 w-full">
                      <div className="w-full bg-[#F3F4F6] rounded-xl py-2.5 px-3 border border-slate-100 flex items-center">
                        <span className="text-[10px] text-[#A1A3B0] font-light">Type your task...</span>
                      </div>
                      <span className="text-[8.5px] text-[#8C8E99] font-light mt-1.5 block px-1">
                        Keep it simple. One task only.
                      </span>
                    </div>

                    <div className="grow" />

                    {/* Bottom CTA Button */}
                    <div className="w-full mt-6 px-1">
                      <div className="w-full py-2 bg-[#1A1926] rounded-xl flex flex-col items-center justify-center text-white cursor-pointer hover:bg-slate-900 transition-colors">
                        <span className="text-[9.5px] font-extrabold leading-tight">Set as My</span>
                        <span className="text-[9.5px] font-extrabold leading-tight">Focus</span>
                      </div>
                    </div>

                  </div>

                </div>

                {/* Subtitles/Captions */}
                <div className="text-center">
                  <h4 className="text-[14px] font-sans font-bold text-[#14151D] tracking-tight">Add Task</h4>
                  <p className="text-[11px] text-[#7E808C] font-light mt-1">The commit moment</p>
                </div>
              </div>

              {/* PHONE 02: Home - Empty */}
              <div className="flex flex-col items-center w-[185px] xl:w-[200px] shrink-0">
                <div className="w-full aspect-[375/812] rounded-[34px] bg-[#121118] border-[#222430] border-[9px] p-0.5 shadow-[0_20px_50px_rgba(0,0,0,0.12)] relative overflow-hidden select-none mb-6">
                  
                  {/* Inner screen content */}
                  <div className="w-full h-full bg-white relative rounded-[26px] overflow-hidden flex flex-col justify-between p-4 pt-6 pb-5 font-sans text-left">
                    
                    {/* Status bar */}
                    <div className="w-full flex justify-between items-center text-[10px] font-bold text-slate-900 px-1 select-none">
                      <span>9:41</span>
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-2 border border-slate-900/30 rounded-[3px] flex items-center p-0.5">
                          <div className="h-full w-3/4 bg-slate-900 rounded-[1px]" />
                        </div>
                      </div>
                    </div>

                    {/* Logo/Avatar Line */}
                    <div className="flex justify-between items-center mt-4 px-1">
                      <span className="text-[14.5px] font-extrabold tracking-[-0.03em] text-slate-900 font-sans">justone</span>
                      <div className="w-5 h-5 rounded-full bg-[#EFEFF1] flex items-center justify-center font-bold text-[9px] text-slate-800">
                        P
                      </div>
                    </div>

                    {/* Welcome Text */}
                    <div className="mt-4 px-1">
                      <h3 className="text-[13px] font-bold text-slate-950 leading-tight">Good morning, Prem 👋</h3>
                      <p className="text-[9.5px] text-[#8C8E99] font-normal mt-0.5">Here's your focus for today.</p>
                    </div>

                    {/* Divider */}
                    <div className="w-full h-[1px] bg-slate-100 my-3" />

                    {/* Center Empty State Circle Content */}
                    <div className="flex flex-col items-center justify-center text-center my-auto py-2">
                      <div className="w-10 h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center mb-3">
                        <div className="w-5 h-5 rounded-full border-[2.5px] border-slate-400" />
                      </div>
                      <h4 className="text-[12px] font-bold text-slate-900 tracking-tight">No task yet.</h4>
                      <p className="text-[9px] text-[#A1A3B0] font-light mt-1 max-w-[120px] leading-tight">What will you focus on today?</p>
                    </div>

                    {/* Bottom CTA Button */}
                    <div className="w-full px-1">
                      <div className="w-full py-2.5 bg-[#1A1926] rounded-xl text-center text-white text-[10px] font-semibold cursor-pointer hover:bg-slate-900 transition-colors">
                        + Add Task
                      </div>
                    </div>

                  </div>

                </div>

                {/* Subtitles/Captions */}
                <div className="text-center">
                  <h4 className="text-[14px] font-sans font-bold text-[#14151D] tracking-tight">Home · Empty</h4>
                  <p className="text-[11px] text-[#7E808C] font-light mt-1">Calm invitation</p>
                </div>
              </div>

              {/* PHONE 03: Focus Set (Hero Center Piece!) */}
              <div className="flex flex-col items-center w-[210px] xl:w-[225px] shrink-0 z-20">
                <div className="w-full aspect-[375/812] rounded-[38px] bg-[#121118] border-[#222430] border-[10px] p-0.5 shadow-[0_25px_60px_rgba(0,0,0,0.18)] relative overflow-hidden select-none mb-6">
                  
                  {/* Inner screen content */}
                  <div className="w-full h-full bg-[#161521] relative rounded-[30px] overflow-hidden flex flex-col justify-between p-5 pt-7 pb-6 font-sans text-center">
                    
                    {/* Status bar */}
                    <div className="w-full flex justify-between items-center text-[10px] font-bold text-white/60 px-1 select-none">
                      <span>9:41</span>
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-2 border border-white/20 rounded-[3px] flex items-center p-0.5">
                          <div className="h-full w-3/4 bg-white/70 rounded-[1px]" />
                        </div>
                      </div>
                    </div>

                    <div className="grow" />

                    {/* Victory Checkmark and Texts */}
                    <div className="flex flex-col items-center justify-center my-auto">
                      <div className="w-11 h-11 rounded-full bg-[#202130] border border-white/[0.08] flex items-center justify-center mb-4 shadow-xl">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <h3 className="text-[15px] font-extrabold text-white tracking-tight leading-tight">
                        Your focus is set.
                      </h3>
                      <p className="text-[10.5px] text-slate-400 font-light mt-1.5">
                        Now go make it happen.
                      </p>
                    </div>

                    <div className="grow" />

                    {/* Waiting Message */}
                    <div className="w-full text-center mt-6">
                      <span className="text-[8px] font-mono tracking-[0.1em] text-[#4C4B59] uppercase select-none">
                        Taking you there...
                      </span>
                    </div>

                  </div>

                </div>

                {/* Subtitles/Captions */}
                <div className="text-center">
                  <h4 className="text-[14px] font-sans font-bold text-[#14151D] tracking-tight">Focus Set</h4>
                  <p className="text-[11px] text-[#7E808C] font-light mt-1">Confirmation ritual</p>
                </div>
              </div>

              {/* PHONE 04: Home - Active */}
              <div className="flex flex-col items-center w-[185px] xl:w-[200px] shrink-0">
                <div className="w-full aspect-[375/812] rounded-[34px] bg-[#121118] border-[#222430] border-[9px] p-0.5 shadow-[0_20px_50px_rgba(0,0,0,0.12)] relative overflow-hidden select-none mb-6">
                  
                  {/* Inner screen content */}
                  <div className="w-full h-full bg-white relative rounded-[26px] overflow-hidden flex flex-col justify-between p-4 pt-6 pb-4 font-sans text-left">
                    
                    {/* Status bar */}
                    <div className="w-full flex justify-between items-center text-[10px] font-bold text-slate-900 px-1 select-none">
                      <span>9:41</span>
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-2 border border-slate-900/30 rounded-[3px] flex items-center p-0.5">
                          <div className="h-full w-3/4 bg-slate-900 rounded-[1px]" />
                        </div>
                      </div>
                    </div>

                    {/* Logo/Avatar Line */}
                    <div className="flex justify-between items-center mt-4 px-1">
                      <span className="text-[14.5px] font-extrabold tracking-[-0.03em] text-slate-900 font-sans">justone</span>
                      <div className="w-5 h-5 rounded-full bg-[#EFEFF1] flex items-center justify-center font-bold text-[9px] text-slate-800">
                        P
                      </div>
                    </div>

                    {/* Welcome Message */}
                    <div className="mt-3 px-1">
                      <h3 className="text-[13px] font-bold text-slate-950 leading-tight">Good morning, Prem 👋</h3>
                      <p className="text-[9.5px] text-[#8C8E99] font-normal mt-0.5">Here's your focus for today.</p>
                    </div>

                    {/* Active Goal Task Card */}
                    <div className="mt-3 bg-[#F3F4F6] rounded-2xl p-3.5 text-left border border-slate-100 relative">
                      <span className="text-[8px] font-mono font-bold tracking-widest text-[#8C8E99] uppercase block">
                        YOUR FOCUS
                      </span>
                      <h4 className="text-[12.5px] font-extrabold text-slate-950 mt-1 leading-snug">
                        Read 10 pages today.
                      </h4>
                      <span className="mt-2 inline-block bg-[#1A1926] text-white text-[7.5px] font-bold px-2 py-0.5 rounded-full">
                        Today
                      </span>
                    </div>

                    {/* Done Action Button */}
                    <div className="w-full px-1 mt-3">
                      <div className="w-full py-2 bg-[#1A1926] rounded-xl flex items-center justify-center gap-1 text-white text-[10px] font-bold cursor-pointer hover:bg-slate-900 transition-colors">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Mark as Done</span>
                      </div>
                    </div>

                    {/* Change Task button */}
                    <div className="w-full text-center mt-1">
                      <span className="text-[8.5px] text-[#A1A3B0] font-normal cursor-pointer hover:underline">
                        Change task
                      </span>
                    </div>

                    {/* Bottom Navigation */}
                    <div className="w-full mt-auto pt-2 border-t border-slate-100/80 flex justify-around items-center">
                      <div className="flex flex-col items-center">
                        <div className="w-5 h-5 rounded-full bg-[#1A1926] flex items-center justify-center text-white text-[9px] font-black">
                          H
                        </div>
                        <span className="text-[7px] text-slate-950 font-bold mt-0.5">Home</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-5 h-5 rounded-full bg-[#EFEFF1] flex items-center justify-center text-slate-400 text-[9px] font-bold">
                          P
                        </div>
                        <span className="text-[7px] text-[#A1A3B0] font-medium mt-0.5">Profile</span>
                      </div>
                    </div>

                  </div>

                </div>

                {/* Subtitles/Captions */}
                <div className="text-center">
                  <h4 className="text-[14px] font-sans font-bold text-[#14151D] tracking-tight">Home · Active</h4>
                  <p className="text-[11px] text-[#7E808C] font-light mt-1">One task, full view</p>
                </div>
              </div>

              {/* PHONE 05: Task Complete */}
              <div className="flex flex-col items-center w-[185px] xl:w-[200px] shrink-0">
                <div className="w-full aspect-[375/812] rounded-[34px] bg-[#121118] border-[#222430] border-[9px] p-0.5 shadow-[0_20px_50px_rgba(0,0,0,0.12)] relative overflow-hidden select-none mb-6">
                  
                  {/* Inner screen content */}
                  <div className="w-full h-full bg-white relative rounded-[26px] overflow-hidden flex flex-col justify-between p-4 pt-6 pb-5 font-sans text-center">
                    
                    {/* Status bar */}
                    <div className="w-full flex justify-between items-center text-[10px] font-bold text-slate-900 px-1 select-none">
                      <span>9:41</span>
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-2 border border-slate-900/30 rounded-[3px] flex items-center p-0.5">
                          <div className="h-full w-3/4 bg-slate-900 rounded-[1px]" />
                        </div>
                      </div>
                    </div>

                    {/* Logo Line */}
                    <div className="flex justify-start items-center mt-4 px-1">
                      <span className="text-[14.5px] font-extrabold tracking-[-0.03em] text-slate-900 font-sans">justone</span>
                    </div>

                    <div className="grow" />

                    {/* Victory Complete Layout */}
                    <div className="flex flex-col items-center justify-center my-auto">
                      <div className="w-10 h-10 rounded-full bg-[#1A1926] flex items-center justify-center mb-3 shadow-[0_4px_12px_rgba(26,25,38,0.2)]">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <h3 className="text-[13.5px] font-extrabold text-slate-950 tracking-tight">
                        Task complete!
                      </h3>
                      <p className="text-[9.5px] text-[#8C8E99] font-light mt-1 max-w-[150px] leading-tight">
                        You stayed focused. Well done.
                      </p>
                    </div>

                    <div className="grow" />

                    {/* Action buttons */}
                    <div className="w-full px-1">
                      <div className="w-full py-2 bg-[#1A1926] rounded-xl text-center text-white text-[10px] font-semibold cursor-pointer hover:bg-slate-900 transition-colors">
                        + Add Next Task
                      </div>
                      <div className="w-full text-center mt-2">
                        <span className="text-[8.5px] text-[#A1A3B0] font-normal cursor-pointer hover:underline">
                          Take a break
                        </span>
                      </div>
                    </div>

                  </div>

                </div>

                {/* Subtitles/Captions */}
                <div className="text-center">
                  <h4 className="text-[14px] font-sans font-bold text-[#14151D] tracking-tight">Task Complete</h4>
                  <p className="text-[11px] text-[#7E808C] font-light mt-1">The earned win</p>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* ==================== SECTION 09: THE ENDING ==================== */}
        <section className="w-full py-16 md:py-24 bg-[#14151D] text-[#FCFBF9] border-t border-white/[0.03] relative overflow-hidden z-10 font-sans flex flex-col justify-center items-center">
          
          {/* Subtle background ambient light */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#1E1F2C] rounded-full filter blur-[120px] opacity-[0.25] pointer-events-none select-none" />
          
          <div className="max-w-4xl mx-auto px-6 w-full flex flex-col items-center text-center">
            
            {/* Section indicator */}
            <div className="mb-12">
              <span className="text-xs sm:text-sm font-mono tracking-[0.25em] text-[#7E808C] uppercase select-none">
                09 / FIN
              </span>
            </div>

            {/* Headline */}
            <div className="mb-8">
              <h2 className="text-[52px] sm:text-[76px] lg:text-[92px] font-sans font-extrabold tracking-[-0.04em] leading-[0.95] text-white">
                One task.<br />That’s enough.
              </h2>
            </div>

            {/* Premium, floating, high-fidelity smartphone mockup */}
            <motion.div 
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex justify-center w-full mt-10 mb-14"
            >
              {/* Outer soft lighting glow circle */}
              <div className="absolute -inset-10 bg-radial-gradient from-white/[0.02] to-transparent rounded-full filter blur-xl pointer-events-none select-none" />

              {/* Floating Oscillation Container */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="w-full max-w-[260px] aspect-[375/812] rounded-[44px] bg-[#121118] border-[#222430] border-[10px] p-0.5 shadow-[0_35px_80px_rgba(0,0,0,0.55)] relative overflow-hidden select-none"
              >
                {/* Dynamic Screen Reflected Light Shine */}
                <div className="absolute top-0 left-0 w-full h-full bg-linear-gradient(135deg,_rgba(255,255,255,0.08)_0%,_rgba(255,255,255,0.01)_100%) pointer-events-none z-30" />

                {/* Inner screen content: REAL TASK COMPLETE screen */}
                <div className="w-full h-full bg-white relative rounded-[32px] overflow-hidden flex flex-col justify-between p-5 pt-7 pb-6 font-sans text-center">
                  
                  {/* Status bar */}
                  <div className="w-full flex justify-between items-center text-[10px] font-bold text-slate-900 px-1 pt-1 select-none">
                    <span>9:41</span>
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-2 border border-slate-900/30 rounded-[3px] flex items-center p-0.5">
                        <div className="h-full w-3/4 bg-slate-900 rounded-[1px]" />
                      </div>
                    </div>
                  </div>

                  {/* Logo Line */}
                  <div className="flex justify-start items-center mt-5 px-1">
                    <span className="text-[15.5px] font-extrabold tracking-[-0.03em] text-slate-900 font-sans">justone</span>
                  </div>

                  <div className="grow" />

                  {/* Victory Complete Layout */}
                  <div className="flex flex-col items-center justify-center my-auto">
                    <div className="w-11 h-11 rounded-full bg-[#1A1926] flex items-center justify-center mb-4 shadow-[0_5px_15px_rgba(26,25,38,0.2)]">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-[15px] font-extrabold text-slate-950 tracking-tight leading-tight">
                      Task complete!
                    </h3>
                    <p className="text-[10.5px] text-[#8C8E99] font-light mt-1.5 max-w-[160px] leading-relaxed">
                      You stayed focused. Well done.
                    </p>
                  </div>

                  <div className="grow" />

                  {/* Action buttons */}
                  <div className="w-full px-1">
                    <div className="w-full py-2.5 bg-[#1A1926] rounded-xl text-center text-white text-[10.5px] font-semibold cursor-pointer hover:bg-slate-900 transition-colors">
                      + Add Next Task
                    </div>
                    <div className="w-full text-center mt-2.5">
                      <span className="text-[9px] text-[#A1A3B0] font-normal cursor-pointer hover:underline">
                        Take a break
                      </span>
                    </div>
                  </div>

                </div>

              </motion.div>
            </motion.div>

            {/* Subtext */}
            <div className="max-w-xl mx-auto mb-16">
              <p className="text-xs sm:text-sm md:text-[15px] text-[#8C8E99] font-light tracking-normal leading-[1.65]">
                Justone wasn’t designed to make people do more.<br />
                It was designed to help them focus on what matters.
              </p>
            </div>

            {/* Minimal closing signature line with subtle spacing and elegant typography */}
            <div className="w-full pt-16 flex flex-col items-center justify-center space-y-2 text-center font-mono">
              <div className="w-10 h-[1px] bg-white/10 mb-2" />
              <p className="text-[10px] sm:text-[11px] tracking-[0.3em] text-[#7E808C] uppercase select-none">
                Designed for clarity.
              </p>
              <p className="text-[10px] sm:text-[11px] tracking-[0.3em] text-[#7E808C] uppercase select-none">
                Built for focus.
              </p>
            </div>

          </div>
        </section>

      </main>



    </div>
  );
}
