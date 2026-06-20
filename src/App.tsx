import React, { useEffect, useState, ChangeEvent, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ArrowRight, Zap, ArrowLeft, ChevronUp, Sparkles, Upload, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import PhoneMockup from './components/PhoneMockup';
import FeaturedWork from './components/FeaturedWork';
import WaveBackground from './components/WaveBackground';
import AudioSystem from './components/AudioSystem';
import JustoneCaseStudy from './components/JustoneCaseStudy';
import VideoSandbox from './components/VideoSandbox';
import EtihadCaseStudy from './components/EtihadCaseStudy';
import ElderlyCareCaseStudy from './components/ElderlyCareCaseStudy';
import { SoundType } from './utils/audioSynth';
import { loadVideoAsset } from './utils/videoDB';
import { getMediaItem, setMediaItem, deleteMediaItem, getMediaBinaryFile, setMediaBinaryFile } from './utils/mediaStore';

export default function App() {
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

  const [view, setView] = useState<'home' | 'justone' | 'sandbox' | 'drift' | 'etihad' | 'elderly-care'>(() => {
    try {
      const saved = localStorage.getItem('portfolio_active_view');
      if (saved && ['home', 'justone', 'sandbox', 'drift', 'etihad', 'elderly-care'].includes(saved)) {
        return saved as 'home' | 'justone' | 'sandbox' | 'drift' | 'etihad' | 'elderly-care';
      }
    } catch (e) {}
    return 'home';
  });

  // Keep view selection stored so page reloads do not trigger sudden resets back to homepage
  useEffect(() => {
    try {
      localStorage.setItem('portfolio_active_view', view);
    } catch (e) {}
  }, [view]);
  const [scrolled, setScrolled] = useState(false);
  const [activeSound, setActiveSound] = useState<SoundType>('off');

  // State for all 7 independent cinematic/portfolio frame images using the second high-end upload style
  const [cinematicImages, setCinematicImages] = useState<string[]>(() => {
    const defaults = [
      '/src/assets/images/drift_hero_final_replica_1781764660374.jpg',
      '/src/assets/images/drift_cinematic_photo_precise_1781764216826.jpg',
      '/src/assets/images/drift_cinematic_film_1781763747849.jpg',
      '/src/assets/images/justone_mockup_1781453220549.jpg',
      '/src/assets/images/justone_android_1781453480982.jpg',
      '/src/assets/images/drift_hero_final_replica_1781764660374.jpg',
      '/src/assets/images/drift_cinematic_photo_precise_1781764216826.jpg'
    ];
    try {
      const saved = localStorage.getItem('drift_cinematic_images');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 7) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to parse dynamic cinematic images', e);
    }
    return defaults;
  });

  // State for optional cinematic video upload in the Drift view
  const [heroVideo, setHeroVideo] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('drift_locked_hero_video');
      return saved || '';
    } catch (e) {
      return '';
    }
  });

  // State for optional audio/MP3 soundtrack attached to the video
  const [heroAudio, setHeroAudio] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('drift_locked_hero_audio');
      return saved || '';
    } catch (e) {
      return '';
    }
  });
  const [heroAudioName, setHeroAudioName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('drift_locked_hero_audio_name');
      return saved || '';
    } catch (e) {
      return '';
    }
  });
  const [audioMuted, setAudioMuted] = useState<boolean>(false);
  const [videoPlaying, setVideoPlaying] = useState<boolean>(true);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [videoCurrentTime, setVideoCurrentTime] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [notification, setNotification] = useState<string | null>(null);
  const [isInitializingDrift, setIsInitializingDrift] = useState<boolean>(true);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const handleAudioUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const audioUrl = URL.createObjectURL(file);
    setHeroAudio(audioUrl);
    setHeroAudioName(file.name);

    try {
      try {
        localStorage.setItem('drift_locked_hero_audio_name', file.name);
      } catch (err) {}
      await setMediaBinaryFile('drift_locked_hero_audio', file, file.name);
      await setMediaItem('drift_locked_hero_audio_name', file.name);
      showNotification("Soundtrack uploaded and cached successfully.");
    } catch (err) {
      console.error("Failed to persist soundtrack", err);
      showNotification("Soundtrack uploaded successfully.");
    }
  };

  const togglePlayPause = () => {
    if (!videoRef.current) return;
    if (videoPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(err => {
        console.warn('Playback error:', err);
      });
    }
  };

  const handleVideoPlay = () => {
    setVideoPlaying(true);
    if (audioRef.current && !audioMuted) {
      audioRef.current.play().catch(err => {
        console.warn('Audio play sync blocked or deferred:', err);
      });
    }
  };

  const handleVideoPause = () => {
    setVideoPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const handleVideoTimeUpdate = () => {
    if (videoRef.current) {
      setVideoCurrentTime(videoRef.current.currentTime);
      if (!videoDuration && videoRef.current.duration) {
        setVideoDuration(videoRef.current.duration);
      }
      if (audioRef.current) {
        if (Math.abs(audioRef.current.currentTime - videoRef.current.currentTime) > 0.25) {
          audioRef.current.currentTime = videoRef.current.currentTime;
        }
      }
    }
  };

  const handleVideoSeeking = () => {
    if (videoRef.current) {
      setVideoCurrentTime(videoRef.current.currentTime);
      if (audioRef.current) {
        audioRef.current.currentTime = videoRef.current.currentTime;
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setVideoDuration(videoRef.current.duration);
    }
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current || !videoDuration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const clickPercentage = clickX / width;
    const newTime = clickPercentage * videoDuration;
    
    videoRef.current.currentTime = newTime;
    setVideoCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const formatVideoTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return '0:00';
    const mins = Math.floor(timeInSeconds / 60);
    const secs = Math.floor(timeInSeconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Use direct object URL for immediate high-performance playback of larger video files without lagging UI
    const videoUrl = URL.createObjectURL(file);
    setHeroVideo(videoUrl);

    try {
      await setMediaBinaryFile('drift_locked_hero_video', file, file.name);
      showNotification("Sequence uploaded and cached successfully.");
    } catch (err) {
      console.error("Failed to persist video sequence", err);
      showNotification("Sequence uploaded successfully.");
    }
  };

  const handleCinematicImageUpload = (index: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setCinematicImages(prev => {
          const next = [...prev];
          next[index] = dataUrl;
          
          (async () => {
            try {
              try {
                localStorage.setItem('drift_cinematic_images', JSON.stringify(next));
              } catch (e) {
                // Silence localStorage quota limits
              }
              await setMediaItem('drift_cinematic_images', next);
              showNotification(`Cinematic Frame // 0${index + 1} updated successfully.`);
            } catch (err) {
              console.error('Failed to save cinematic image to database', err);
              showNotification(`Cinematic Frame // 0${index + 1} updated successfully (session persistent).`);
            }
          })();

          return next;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  // Global persistent walkthrough video state shared across all vistas to prevent reset on navigation
  const [globalVideoUrl, setGlobalVideoUrl] = useState<string>("https://d8j0ntlcm91z4.cloudfront.net/user_2yreG3hlWBk2OGeKg1t3A8zZ6tI/hf_20260614_075303_547c6269-1b93-4f82-8dc4-fee649cede36.mp4");
  const [globalVideoName, setGlobalVideoName] = useState<string | null>("Just One App.mp4");

  // Load persistent video walkthrough asset from IndexedDB on initial mount
  useEffect(() => {
    async function initRootPersistentVideo() {
      try {
        const saved = await loadVideoAsset();
        if (saved) {
          setGlobalVideoUrl(saved.url);
          setGlobalVideoName(saved.name);
        } else {
          // Absolute reliable default stream (approved walkthrough asset "Just One App.mp4")
          setGlobalVideoUrl("https://d8j0ntlcm91z4.cloudfront.net/user_2yreG3hlWBk2OGeKg1t3A8zZ6tI/hf_20260614_075303_547c6269-1b93-4f82-8dc4-fee649cede36.mp4");
          setGlobalVideoName("Just One App.mp4");
        }
      } catch (err) {
        console.warn("Could not retrieve persistent root walkthrough video:", err);
      }
    }
    initRootPersistentVideo();
  }, []);

  // Load highly customized Drift media assets from IndexedDB on initial mount
  useEffect(() => {
    async function initDriftDBAssets() {
      try {
        const dbImages = await getMediaItem<string[]>('drift_cinematic_images');
        if (dbImages && Array.isArray(dbImages) && dbImages.length === 7) {
          setCinematicImages(dbImages);
        }
        
        const dbVideoFile = await getMediaBinaryFile('drift_locked_hero_video');
        if (dbVideoFile && dbVideoFile.url) {
          setHeroVideo(dbVideoFile.url);
        }
        
        const dbAudioFile = await getMediaBinaryFile('drift_locked_hero_audio');
        if (dbAudioFile && dbAudioFile.url) {
          setHeroAudio(dbAudioFile.url);
        }

        const dbAudioName = await getMediaItem<string>('drift_locked_hero_audio_name');
        if (dbAudioName) {
          setHeroAudioName(dbAudioName);
        }
      } catch (err) {
        console.warn("Could not retrieve drift media from IndexedDB:", err);
      } finally {
        setIsInitializingDrift(false);
      }
    }
    initDriftDBAssets();
  }, []);

  // Sync scroll on mount & handle scroll detection
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });

    const handleScroll = () => {
      // Show navigation if scrolled down past the hero (e.g. 400px)
      if (window.scrollY > 400) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [view]);

  const handleReturnToPortfolio = () => {
    setView('home');
  };

  return (
    <AnimatePresence mode="wait">
      {view === 'home' ? (
        <motion.div
          key="home"
          initial={{ opacity: 0, scale: 0.98, filter: 'blur(12px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.98, filter: 'blur(12px)' }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="bg-[#050505] text-[#FCFBF9] selection:bg-orange-500 selection:text-black antialiased min-h-screen relative overflow-x-hidden"
        >
          {/* Cinematic Animated Background with Floating Orbs & Drifting Technical Particles */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            {/* Ambient Cinematic Background Video */}
            <video
              src="https://d8j0ntlcm91z4.cloudfront.net/user_2yreG3hlWBk2OGeKg1t3A8zZ6tI/hf_20260614_075303_547c6269-1b93-4f82-8dc4-fee649cede36.mp4"
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-[0.16] blur-[3px]"
            />

            {/* Elegant Interactive WaveBackground */}
            <WaveBackground accentColor="orange" isMuted={false} activeSound={activeSound} />
            
            {/* Multi-layered cinematic radial vignette & color isolation */}
            <div className="absolute inset-0 bg-radial-dark-vignette opacity-90 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-transparent to-[#050505] pointer-events-none" />
            
            {/* Left Warm Breathing Focus Orb */}
            <motion.div 
              animate={{
                x: [0, 45, -25, 0],
                y: [0, -35, 45, 0],
                scale: [1, 1.15, 0.9, 1],
                opacity: [0.03, 0.07, 0.05, 0.03]
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute top-[18%] left-[8%] w-[42vw] h-[42vw] rounded-full bg-orange-500 blur-[130px] pointer-events-none" 
            />

            {/* Right Ambient Accent Orb */}
            <motion.div 
              animate={{
                x: [0, -40, 30, 0],
                y: [0, 30, -40, 0],
                scale: [1, 0.9, 1.1, 1],
                opacity: [0.03, 0.05, 0.04, 0.03]
              }}
              transition={{
                duration: 24,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute bottom-[22%] right-[8%] w-[40vw] h-[40vw] rounded-full bg-orange-600 blur-[120px] pointer-events-none" 
            />

            {/* Micro Technical Pixel Particles (Constellation-like drift animation) */}
            <div className="absolute inset-0">
              {Array.from({ length: 16 }).map((_, i) => {
                const randomX = (i * 7.1 + 5) % 100;
                const randomY = (i * 12.3 + 10) % 100;
                const size = i % 3 === 0 ? 3 : i % 2 === 0 ? 2 : 1; // Varying particle scale
                const duration = 18 + (i % 5) * 4; // Varying velocities
                const delay = -5 - (i % 4) * 3;
                return (
                  <motion.div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: `${randomX}%`,
                      top: `${randomY}%`,
                      width: `${size}px`,
                      height: `${size}px`,
                      backgroundColor: '#f97316',
                      borderRadius: '50%',
                    }}
                    animate={{
                      y: [0, -90, 0],
                      opacity: [0.08, 0.45, 0.08],
                      scale: [1, 1.4, 1],
                    }}
                    transition={{
                      duration: duration,
                      delay: delay,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Permanent Premium Global Header for clear navigation */}
          <header className="sticky top-0 z-50 w-full bg-[#050505]/80 backdrop-blur-md border-b border-white/5 py-4 px-6 md:px-12">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                <span className="text-xs font-mono tracking-widest font-black text-white hover:text-orange-500 transition-colors cursor-pointer" onClick={() => setView('home')}>PREM SINGH</span>
              </div>
              <nav className="flex items-center gap-4 sm:gap-6">
                <button
                  onClick={() => {
                    setView('home');
                    document.getElementById('featured-work')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-[10px] font-mono uppercase tracking-wider font-bold transition-colors text-neutral-400 hover:text-white cursor-pointer"
                >
                  Portfolio
                </button>
                <button
                  onClick={() => setView('justone')}
                  className="text-[10px] font-mono uppercase tracking-wider font-bold transition-colors text-neutral-400 hover:text-white cursor-pointer"
                >
                  Case Study
                </button>
              </nav>
            </div>
          </header>

          {/* HERO SECTION */}
          <main className="w-full max-w-7xl mx-auto px-6 md:px-12 pt-8 md:pt-14 pb-16 text-center relative z-10">
            
            {/* Center-aligned product design portfolio pill */}
            <div className="flex justify-center mb-12">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="inline-flex items-center gap-1.5 px-6 py-2 rounded-full bg-white text-black text-[9px] font-mono font-bold uppercase tracking-[0.16em] leading-none shadow-xl"
              >
                <span className="text-orange-500 font-sans text-xs">✦</span>
                <span className="text-black">PREM SINGH</span>
                <span className="text-neutral-400 font-sans">•</span>
                <span className="text-black">PRODUCT DESIGN PORTFOLIO</span>
              </motion.div>
            </div>

            <div className="max-w-4xl mx-auto space-y-6 mb-12">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.0, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                id="main-brand-hero-title"
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7.5xl font-sans font-semibold tracking-tight text-white leading-[1.14]"
              >
                Designing digital products <br />
                that feel simple, <br />
                <span className="text-orange-500 relative inline-block pb-2">
                  clear, and human.
                  <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-orange-500" />
                </span>
              </motion.h1>
            </div>

            {/* Symmetric Three-Column Layout Scene */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center justify-center my-6 md:my-10 relative z-20 max-w-6xl mx-auto">
              
              {/* Left Column (Span 3): UX Statement / Bound Indicator */}
              <div className="md:col-span-3 text-left space-y-4 md:pr-4">
                <div className="inline-flex items-center gap-1.5 py-1">
                  <span className="w-2.5 h-2.5 bg-orange-500 rotate-45 border border-orange-400" />
                  <span className="w-1.5 h-1.5 bg-neutral-300 rotate-45" />
                </div>
                <p className="text-xs text-neutral-400 font-light leading-relaxed max-w-[280px] md:max-w-none">
                  I create clear, friendly designs for websites and apps. My focus is on making screens easy to understand and simple for everyone to use.
                </p>

              </div>

              {/* Center Column (Span 6): Showcase Device */}
              <div className="md:col-span-6 flex items-center justify-center relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-orange-500/[0.015] blur-[80px] pointer-events-none" />
                <PhoneMockup scaleClass="prominent" accentColor="orange" showGridLines={true} videoUrl={globalVideoUrl} />
              </div>

              {/* Right Column (Span 3): Experience metrics, hand drawn arrow pointing to button & CTA */}
              <div className="md:col-span-3 text-left space-y-5 md:pl-4 relative flex flex-col justify-center">
                
                {/* Bio block desc */}
                <p className="text-xs text-neutral-400 font-light leading-relaxed max-w-[280px] md:max-w-none">
                  Bridging the physical and digital worlds—with experience crafting everything from furniture and hands-on designs to websites and helpful everyday mobile apps.
                </p>

                {/* Skeuomorphic Hand-Drawn Glowing Pointer Line */}
                <div className="absolute right-[80%] bottom-[42px] w-12 h-12 text-orange-500/40 hidden lg:block -rotate-12 pointer-events-none">
                  <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
                    <path d="M 15,15 C 30,35 25,60 55,75 M 55,75 L 42,76 M 55,75 L 56,62" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

            </div>

            {/* CTA Explore Button */}
            <div className="pt-2 flex flex-wrap gap-4 justify-center items-center">
              <button
                onClick={() => document.getElementById('featured-work')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-orange-500 hover:bg-orange-400 text-black text-[10px] font-mono font-black uppercase tracking-wider transition-all duration-300 hover:scale-[1.03] shadow-[0_15px_30px_rgba(249,115,22,0.3)] cursor-pointer"
              >
                <span>Explore My Work</span>
                <span>↗</span>
              </button>
            </div>

            {/* Scroll Trigger Indicator */}
            <div className="pt-2">
              <button
                onClick={() => document.getElementById('featured-work')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-10 h-10 rounded-full border border-white/5 hover:border-orange-500/30 flex items-center justify-center mx-auto transition-all duration-350 cursor-pointer group"
              >
                <span className="text-neutral-500 text-xs font-mono group-hover:text-orange-500 transition-colors animate-bounce">↓</span>
              </button>
            </div>
          </main>

          {/* FEATURED WORK COMPONENT - passing all callbacks */}
          <FeaturedWork 
            onExploreJustone={() => setView('justone')} 
            onExploreDrift={() => setView('drift')}
            onExploreEtihad={() => setView('etihad')}
            onExploreElderlyCare={() => setView('elderly-care')}
          />

          {/* Clean, high-end minimal footer */}
          <footer className="w-full h-24 flex justify-between items-center max-w-7xl mx-auto px-6 md:px-12 text-[10px] font-mono text-neutral-500 border-t border-white/5 mt-12">
            <span>© {new Date().getFullYear()} PREM SINGH</span>
            <span>VISUAL CRAFT PORTFOLIO</span>
          </footer>
        </motion.div>
      ) : view === 'drift' ? (
        <motion.div
          key="drift"
          initial={{ opacity: 0, scale: 0.98, filter: 'blur(12px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.98, filter: 'blur(12px)' }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="min-h-screen w-full bg-[#050505] text-[#FCFBF9] selection:bg-orange-500 selection:text-black antialiased flex flex-col items-center justify-start overflow-y-auto relative"
        >
          {/* Absolute high-end dark ambient vignette */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60 pointer-events-none z-0" />
          
          {/* Top navigation/header section exactly matching the cinematic layout */}
          <header className="w-full border-b border-white/5 py-4 z-40 relative bg-[#050505]/95 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
              <button
                onClick={handleReturnToPortfolio}
                className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full hover:bg-white/5 border border-transparent hover:border-white/5 text-xs font-mono tracking-wider transition-all duration-300 font-semibold cursor-pointer text-neutral-300 hover:text-white"
              >
                <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-neutral-500" />
                <span>PORTFOLIO</span>
              </button>

              <div className="flex items-center gap-2.5 text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
                <span>WALKTHROUGH</span>
              </div>
            </div>
          </header>

          <div className="w-full max-w-7xl flex flex-col gap-6 md:gap-8 z-10 relative px-4 py-8 md:py-12">
            {/* Cinematic Video Upload and Showcase Section */}
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-4 px-2">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-orange-500 font-bold">
                  Cinematic Video Sequence // 01
                </span>
                
                <div className="flex items-center gap-4">
                  {/* Premium Synced Background Soundtrack Control */}
                  {heroVideo && (
                    <div className="flex items-center gap-3 bg-white/5 border border-white/5 hover:border-white/10 px-3 py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider transition-all">
                      {heroAudio ? (
                        <div className="flex items-center gap-2">
                          <span className="text-orange-500 animate-pulse">🎵</span>
                          <span className="text-white max-w-[150px] truncate" title={heroAudioName}>
                            {heroAudioName || 'Audio Synced'}
                          </span>
                          <button
                            onClick={() => setAudioMuted(!audioMuted)}
                            className="bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded text-[8px] font-bold text-neutral-200 transition-all cursor-pointer"
                          >
                            {audioMuted ? 'UNMUTE MUSIC' : 'MUTE MUSIC'}
                          </button>
                          <button
                            onClick={() => {
                              setHeroAudio('');
                              setHeroAudioName('');
                              try {
                                localStorage.removeItem('drift_locked_hero_audio');
                                localStorage.removeItem('drift_locked_hero_audio_name');
                              } catch (err) {}
                              deleteMediaItem('drift_locked_hero_audio');
                              deleteMediaItem('drift_locked_hero_audio_name');
                              showNotification("Soundtrack removed.");
                            }}
                            className="text-neutral-500 hover:text-orange-400 ml-1 cursor-pointer font-bold"
                            title="Remove soundtrack"
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        <label className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors cursor-pointer">
                          <span className="text-neutral-500">🎵</span>
                          <span>Sync Soundtrack (MP3)</span>
                          <input
                            type="file"
                            accept="audio/*"
                            className="hidden"
                            onChange={handleAudioUpload}
                          />
                        </label>
                      )}
                    </div>
                  )}

                  {heroVideo && (
                    <button
                      onClick={() => {
                        setHeroVideo('');
                        setHeroAudio('');
                        setHeroAudioName('');
                        try {
                          localStorage.removeItem('drift_locked_hero_video');
                          localStorage.removeItem('drift_locked_hero_audio');
                          localStorage.removeItem('drift_locked_hero_audio_name');
                        } catch (err) {}
                        deleteMediaItem('drift_locked_hero_video');
                        deleteMediaItem('drift_locked_hero_audio');
                        deleteMediaItem('drift_locked_hero_audio_name');
                        showNotification("Sequence and soundtrack removed.");
                      }}
                      className="text-[9px] font-mono uppercase tracking-wider text-neutral-500 hover:text-white transition-colors cursor-pointer"
                    >
                      Clear Sequence
                    </button>
                  )}
                </div>
              </div>

              {isInitializingDrift ? (
                <div className="w-full aspect-[16/9] rounded-[1.5rem] md:rounded-[2.5rem] bg-[#0c0c0e]/30 border border-white/5 flex flex-col items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-radial-dark-vignette opacity-40 pointer-events-none" />
                  <div className="flex flex-col items-center gap-2 z-10">
                    <div className="w-2.5 h-2.5 rounded-full bg-orange-500/80 animate-ping mb-1" />
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-bold">Initializing Drift Sequence...</span>
                  </div>
                </div>
              ) : (!heroVideo && isEditMode) ? (
                <label className="group relative w-full aspect-[16/9] overflow-hidden rounded-[1.5rem] md:rounded-[2.5rem] bg-[#0c0c0e]/40 hover:bg-[#121215]/60 border border-dashed border-white/10 hover:border-orange-500/30 transition-all duration-500 flex flex-col items-center justify-center cursor-pointer p-8">
                  {/* Subtle decorative background pattern support styling */}
                  <div className="absolute inset-0 bg-radial-dark-vignette opacity-40 pointer-events-none" />
                  
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    className="w-12 h-12 rounded-full bg-white/5 group-hover:bg-orange-500/10 flex items-center justify-center border border-white/10 group-hover:border-orange-500/25 transition-all duration-300 mb-4 z-10"
                  >
                    <Upload className="w-5 h-5 text-neutral-400 group-hover:text-orange-400 transition-colors" />
                  </motion.div>

                  <div className="space-y-1.5 text-center z-10">
                    <span className="block text-[11px] font-mono uppercase tracking-[0.2em] font-black text-neutral-300 group-hover:text-white transition-colors">
                      Upload Cinematic Walkthrough or Reel
                    </span>
                    <p className="text-[10px] font-mono tracking-wider text-neutral-500 max-w-sm mx-auto uppercase">
                      Drag & drop or Click to choose MP4 / WebM
                    </p>
                  </div>

                  <input 
                    type="file" 
                    accept="video/*" 
                    className="hidden" 
                    onChange={handleVideoUpload} 
                  />
                </label>
              ) : (
                <div className="relative w-full aspect-[16/9] overflow-hidden rounded-[1.5rem] md:rounded-[2.5rem] bg-[#020202] border border-white/5 shadow-[0_0_80px_rgba(0,0,0,0.92)] z-10 flex flex-col justify-end items-center group/player">
                  {/* Soft edge ambient shadow */}
                  <div className="absolute inset-0 shadow-[inset_0_0_40px_rgba(0,0,0,0.95)] pointer-events-none z-15" />
                  
                  {heroAudio && (
                    <audio
                       ref={audioRef}
                       src={heroAudio}
                       loop
                       muted={audioMuted}
                    />
                  )}

                  <video
                    ref={videoRef}
                    src={heroVideo || "https://d8j0ntlcm91z4.cloudfront.net/user_2yreG3hlWBk2OGeKg1t3A8zZ6tI/hf_20260614_075303_547c6269-1b93-4f82-8dc4-fee649cede36.mp4"}
                    autoPlay
                    loop
                    muted={!!heroAudio || audioMuted} // Silences video's audio if background music is active or manually muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-contain select-none cursor-pointer z-10"
                    onClick={togglePlayPause}
                    onPlay={handleVideoPlay}
                    onPause={handleVideoPause}
                    onTimeUpdate={handleVideoTimeUpdate}
                    onSeeking={handleVideoSeeking}
                    onSeeked={handleVideoSeeking}
                    onLoadedMetadata={handleLoadedMetadata}
                  />
                  
                  {/* Big Center Play/Pause Overlay Button when Paused */}
                  <AnimatePresence>
                    {!videoPlaying && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        onClick={togglePlayPause}
                        className="absolute z-25 p-5 rounded-full bg-orange-500/90 text-black hover:bg-orange-400 transition-all duration-300 shadow-2xl cursor-pointer hover:scale-110 flex items-center justify-center animate-pulse"
                      >
                        <Play className="w-8 h-8 fill-black translate-x-0.5" />
                      </motion.button>
                    )}
                  </AnimatePresence>

                  {/* High-end cinematic control dock (Slide-up on hover or persistent) */}
                  <div className="absolute bottom-0 inset-x-0 z-30 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-4 md:p-6 flex flex-col gap-3 translate-y-2 group-hover/player:translate-y-0 opacity-0 group-hover/player:opacity-100 transition-all duration-300 pointer-events-auto">
                    
                    {/* Progress Slider (Interactive & Fluid) */}
                    <div 
                      onClick={handleProgressBarClick}
                      className="group/slider relative w-full h-1 bg-white/20 hover:h-1.5 rounded-full cursor-pointer transition-all duration-200"
                    >
                      <div 
                        className="absolute top-0 left-0 bottom-0 bg-orange-500 rounded-full transition-all duration-75 relative"
                        style={{ width: `${videoDuration ? (videoCurrentTime / videoDuration) * 100 : 0}%` }}
                      >
                        {/* Elegant glowing handle thumb */}
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white scale-0 group-hover/slider:scale-100 transition-transform duration-200 shadow-[0_0_8px_rgba(251,146,60,0.8)]" />
                      </div>
                    </div>

                    {/* Bottom Controls panel row */}
                    <div className="flex items-center justify-between gap-4">
                      
                      {/* Left: Play/Pause Button & Time Indicators */}
                      <div className="flex items-center gap-4">
                        <button
                          onClick={togglePlayPause}
                          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all duration-200 cursor-pointer"
                        >
                          {videoPlaying ? (
                            <Pause className="w-3.5 h-3.5 fill-white" />
                          ) : (
                            <Play className="w-3.5 h-3.5 fill-white translate-x-0.5" />
                          )}
                        </button>

                        <div className="text-[10px] font-mono tracking-widest text-neutral-300 font-bold select-none">
                          <span>{formatVideoTime(videoCurrentTime)}</span>
                          <span className="text-neutral-500 mx-1.5">/</span>
                          <span className="text-neutral-500">{formatVideoTime(videoDuration)}</span>
                        </div>
                      </div>

                      {/* Center: Synced audio feedback if soundtrack is uploaded */}
                      {heroAudio && (
                        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[8px] font-mono uppercase tracking-widest animate-pulse max-w-[200px] truncate">
                          <span className="text-[10px]">🎵</span>
                          <span className="truncate">{heroAudioName || "Music Sync Active"}</span>
                        </div>
                      )}

                      {/* Right: Sound Trigger & Replace button */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setAudioMuted(!audioMuted)}
                          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all duration-200 cursor-pointer"
                          title={audioMuted ? "Unmute" : "Mute pointer sound / soundtrack"}
                        >
                          {audioMuted ? (
                            <VolumeX className="w-4 h-4 text-neutral-400" />
                          ) : (
                            <Volume2 className="w-4 h-4 text-white" />
                          )}
                        </button>

                        {isEditMode && (
                          <label className="h-8 px-4 rounded-full bg-white/10 hover:bg-white/20 text-white hover:text-orange-400 border border-white/5 flex items-center justify-center text-[10px] font-mono uppercase tracking-wider transition-all duration-200 cursor-pointer gap-2">
                            <Upload className="w-3 h-3" />
                            <span>Replace Sequence</span>
                            <input 
                              type="file" 
                              accept="video/*" 
                              className="hidden" 
                              onChange={handleVideoUpload} 
                            />
                          </label>
                        )}
                      </div>

                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 7 Visually-Consistent Premium Image Upload Sections (Second Upload Design System) */}
            {cinematicImages.map((image, idx) => {
              const displayIndex = String(idx + 1).padStart(2, '0');
              return (
                <div key={idx} className="space-y-2 pt-2">
                  <div className="flex justify-between items-center px-2">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-bold">
                      Extended Cinematic Frame // {displayIndex}
                    </span>
                    <span className="text-[9px] font-mono text-neutral-600 font-bold uppercase tracking-wider">
                      Adaptive Aspect // Slot {displayIndex}
                    </span>
                  </div>

                  {/* Centered large cinematic showcase frame with self-adaptive natural aspect ratio to remove empty black bars */}
                  <div className="w-full flex justify-center items-center overflow-x-auto scrollbar-none py-2">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.99, filter: 'blur(10px)' }}
                      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                      className="relative shrink-0 rounded-[1.5rem] md:rounded-[2.5rem] bg-[#020202] border border-white/5 shadow-[0_0_80px_rgba(0,0,0,0.92)] z-10 flex items-center justify-center group"
                      style={{ 
                        width: '1920px', 
                        maxWidth: '100%',
                      }}
                    >
                      {/* Soft edge ambient shadow */}
                      <div className="absolute inset-0 shadow-[inset_0_0_40px_rgba(0,0,0,0.95)] pointer-events-none z-15 rounded-[1.5rem] md:rounded-[2.5rem]" />

                      {/* The uploaded image, exactly as uploaded, centered and fully visible utilizing its natural aspect ratio */}
                      <img
                        src={image}
                        alt={`Extended Cinematic Frame ${displayIndex}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-auto select-none pointer-events-none z-10 rounded-[1.5rem] md:rounded-[2.5rem]"
                      />

                      {/* High fidelity upload trigger overlaid cleanly */}
                      {isEditMode && (
                        <div className="absolute inset-0 z-25 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                          <label 
                            className="pointer-events-auto bg-orange-500 hover:bg-orange-400 text-black px-5 py-3 rounded-xl text-xs font-mono font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_15px_30px_rgba(249,115,22,0.35)] transform transition-transform hover:scale-105"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Upload className="w-4 h-4" />
                            <span>Upload Frame Image</span>
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => handleCinematicImageUpload(idx, e)} 
                            />
                          </label>
                        </div>
                      )}

                     </motion.div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Floating high-end minimalist control dock */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-12 z-20 flex items-center gap-6 px-6 py-3 bg-black/60 hover:bg-black/85 border border-white/5 hover:border-white/10 rounded-full shadow-[0_15px_35px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-all duration-300"
          >
            {/* Back Button */}
            <button
              onClick={handleReturnToPortfolio}
              className="text-[10px] font-mono uppercase tracking-[0.18em] font-bold text-neutral-400 hover:text-white transition-colors duration-200 flex items-center gap-2 cursor-pointer"
              title="Back to Portfolio Index"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-neutral-500" />
              <span>Back to Portfolio</span>
            </button>
          </motion.div>

          {/* Subtle overlay status notification toast */}
          <AnimatePresence>
            {notification && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="absolute bottom-6 right-6 z-40 bg-neutral-900/90 border border-white/10 text-neutral-300 px-4 py-2 rounded-lg text-[9px] font-mono uppercase tracking-wider shadow-xl backdrop-blur-md"
              >
                {notification}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ) : view === 'justone' ? (
        <JustoneCaseStudy 
          onBack={handleReturnToPortfolio} 
          onGoToSandbox={() => setView('sandbox')}
          videoUrl={globalVideoUrl}
          setVideoUrl={setGlobalVideoUrl}
          videoName={globalVideoName}
          setVideoName={setGlobalVideoName}
        />
      ) : view === 'etihad' ? (
        <EtihadCaseStudy onBack={handleReturnToPortfolio} />
      ) : view === 'elderly-care' ? (
        <ElderlyCareCaseStudy onBack={handleReturnToPortfolio} />
      ) : (
        <VideoSandbox 
          onBack={handleReturnToPortfolio} 
          videoUrl={globalVideoUrl}
          setVideoUrl={setGlobalVideoUrl}
          videoName={globalVideoName}
          setVideoName={setGlobalVideoName}
        />
      )}
    </AnimatePresence>
  );
}
