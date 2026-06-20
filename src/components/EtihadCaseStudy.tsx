import React, { useEffect, useState, ChangeEvent, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Upload, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { getMediaItem, setMediaItem, deleteMediaItem, getMediaBinaryFile, setMediaBinaryFile } from '../utils/mediaStore';

interface EtihadCaseStudyProps {
  onBack: () => void;
}

const ETIHAD_DEFAULTS = [
  'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1517479149777-5f3b1511d5ad?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1483450388369-9ed95738483c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1519074002996-a69e7ac46a42?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1530521951415-32410a88b2ad?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1488085061387-422e29b40080?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80'
];

export default function EtihadCaseStudy({ onBack }: EtihadCaseStudyProps) {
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

  const [cinematicImages, setCinematicImages] = useState<string[]>(ETIHAD_DEFAULTS);
  const [heroVideo, setHeroVideo] = useState<string>('');
  const [heroAudio, setHeroAudio] = useState<string>('');
  const [heroAudioName, setHeroAudioName] = useState<string>('');
  const [audioMuted, setAudioMuted] = useState<boolean>(false);
  const [videoPlaying, setVideoPlaying] = useState<boolean>(true);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [videoCurrentTime, setVideoCurrentTime] = useState<number>(0);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [notification, setNotification] = useState<string | null>(null);
  const [videoSlot36, setVideoSlot36] = useState<string>('');
  const [videoSlot37, setVideoSlot37] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  useEffect(() => {
    async function initEtihadAssets() {
      try {
        const dbImages = await getMediaItem<string[]>('etihad_cinematic_images');
        if (dbImages && Array.isArray(dbImages)) {
          const merged = [...ETIHAD_DEFAULTS];
          for (let i = 0; i < Math.min(dbImages.length, 37); i++) {
            if (dbImages[i]) {
              merged[i] = dbImages[i];
            }
          }
          setCinematicImages(merged);
        }
        
        const dbVideoFile = await getMediaBinaryFile('etihad_locked_hero_video');
        if (dbVideoFile && dbVideoFile.url) {
          setHeroVideo(dbVideoFile.url);
        }

        const dbVideo36 = await getMediaBinaryFile('etihad_cinematic_video_35') || await getMediaBinaryFile('etihad_cinematic_video_36');
        if (dbVideo36 && dbVideo36.url) {
          setVideoSlot36(dbVideo36.url);
        }

        const dbVideo37 = await getMediaBinaryFile('etihad_cinematic_video_36') || await getMediaBinaryFile('etihad_cinematic_video_37');
        if (dbVideo37 && dbVideo37.url) {
          setVideoSlot37(dbVideo37.url);
        }
        
        const dbAudioFile = await getMediaBinaryFile('etihad_locked_hero_audio');
        if (dbAudioFile && dbAudioFile.url) {
          setHeroAudio(dbAudioFile.url);
        }

        const dbAudioName = await getMediaItem<string>('etihad_locked_hero_audio_name');
        if (dbAudioName) {
          setHeroAudioName(dbAudioName);
        }
      } catch (err) {
        console.warn("Could not retrieve Etihad media from IndexedDB:", err);
      } finally {
        setIsInitializing(false);
      }
    }
    initEtihadAssets();
  }, []);

  const handleAudioUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const audioUrl = URL.createObjectURL(file);
    setHeroAudio(audioUrl);
    setHeroAudioName(file.name);

    try {
      try {
        localStorage.setItem('etihad_locked_hero_audio_name', file.name);
      } catch (err) {}
      await setMediaBinaryFile('etihad_locked_hero_audio', file, file.name);
      await setMediaItem('etihad_locked_hero_audio_name', file.name);
      showNotification("Etihad Soundtrack uploaded and cached successfully.");
    } catch (err) {
      console.error("Failed to persist Etihad soundtrack", err);
      showNotification("Etihad Soundtrack uploaded successfully.");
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

    const videoUrl = URL.createObjectURL(file);
    setHeroVideo(videoUrl);

    try {
      await setMediaBinaryFile('etihad_locked_hero_video', file, file.name);
      showNotification("Etihad Sequence uploaded and cached successfully.");
    } catch (err) {
      console.error("Failed to persist Etihad video sequence", err);
      showNotification("Etihad Sequence uploaded successfully.");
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
                localStorage.setItem('etihad_cinematic_images', JSON.stringify(next));
              } catch (e) {
                // Silence localStorage quota limits
              }
              await setMediaItem('etihad_cinematic_images', next);
              showNotification(`Etihad Frame // 0${index + 1} updated successfully.`);
            } catch (err) {
              console.error('Failed to save Etihad cinematic image to database', err);
              showNotification(`Etihad Frame // 0${index + 1} updated successfully (session persistent).`);
            }
          })();

          return next;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCinematicVideoUpload = async (index: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const videoUrl = URL.createObjectURL(file);
    if (index === 35) {
      setVideoSlot36(videoUrl);
    } else if (index === 36) {
      setVideoSlot37(videoUrl);
    }

    try {
      await setMediaBinaryFile(`etihad_cinematic_video_${index}`, file, file.name);
      showNotification(`Etihad Video Frame // ${String(index + 1).padStart(2, '0')} uploaded and cached successfully.`);
    } catch (err) {
      console.error(`Failed to persist Etihad video frame ${index}`, err);
      showNotification(`Etihad Video Frame // ${String(index + 1).padStart(2, '0')} uploaded successfully.`);
    }
  };

  return (
    <motion.div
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
            onClick={onBack}
            className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full hover:bg-white/5 border border-transparent hover:border-white/5 text-xs font-mono tracking-wider transition-all duration-300 font-semibold cursor-pointer text-neutral-300 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-neutral-500" />
            <span>PORTFOLIO</span>
          </button>

          <div className="flex items-center gap-2.5 text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
            <span>ETIHAD PROJECT</span>
          </div>
        </div>
      </header>

      <div className="w-full max-w-7xl flex flex-col gap-6 md:gap-8 z-10 relative px-4 py-8 md:py-12">
        {/* 37 Visually-Consistent Premium Image/Video Upload Sections */}
        {cinematicImages.map((image, idx) => {
          const displayIndex = String(idx + 1).padStart(2, '0');
          const isVideoSlot = idx === 35 || idx === 36;
          const videoSrc = idx === 35 ? videoSlot36 : videoSlot37;

          return (
            <div key={idx} className="space-y-2 pt-2">
              {idx === 35 && (
                <div className="pt-6 pb-2 mb-4 border-t border-white/5">
                  <h2 className="text-xs md:text-sm font-mono uppercase tracking-[0.3em] text-[#eab308] font-bold">
                    // Home Screen Interaction Flow
                  </h2>
                </div>
              )}
              {idx === 36 && (
                <div className="pt-6 pb-2 mb-4 border-t border-white/5">
                  <h2 className="text-xs md:text-sm font-mono uppercase tracking-[0.3em] text-[#eab308] font-bold">
                    // End to End Booking Flow
                  </h2>
                </div>
              )}
              <div className="flex justify-between items-center px-2">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-bold">
                  {isVideoSlot ? `Etihad Cinematic Motion // ${displayIndex}` : `Etihad Cinematic Frame // ${displayIndex}`}
                </span>
                <span className="text-[9px] font-mono text-[#eab308] border border-[#eab308]/20 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-[#eab308]/5">
                  {isVideoSlot ? 'Motion Format Slot' : `Adaptive Aspect // Slot ${displayIndex}`}
                </span>
              </div>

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
                  <div className="absolute inset-0 shadow-[inset_0_0_40px_rgba(0,0,0,0.95)] pointer-events-none z-15 rounded-[1.5rem] md:rounded-[2.5rem]" />

                  {isVideoSlot && videoSrc ? (
                    <video
                      src={videoSrc}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-auto select-none pointer-events-none z-10 rounded-[1.5rem] md:rounded-[2.5rem]"
                    />
                  ) : (
                    <img
                      src={image}
                      alt={`Etihad Cinematic Frame ${displayIndex}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-auto select-none pointer-events-none z-10 rounded-[1.5rem] md:rounded-[2.5rem]"
                    />
                  )}

                  {isEditMode && (
                    <div className="absolute inset-0 z-25 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                      <label 
                        className="pointer-events-auto bg-orange-500 hover:bg-orange-400 text-black px-5 py-3 rounded-xl text-xs font-mono font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_15px_30px_rgba(249,115,22,0.35)] transform transition-transform hover:scale-105"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Upload className="w-4 h-4" />
                        <span>{isVideoSlot ? 'Upload Frame Video' : 'Upload Frame Image'}</span>
                        <input 
                          type="file" 
                          accept={isVideoSlot ? 'video/*' : 'image/*'} 
                          className="hidden" 
                          onChange={(e) => isVideoSlot ? handleCinematicVideoUpload(idx, e) : handleCinematicImageUpload(idx, e)} 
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
        className="mt-12 z-20 flex items-center gap-6 px-6 py-3 bg-black/60 hover:bg-black/85 border border-white/5 hover:border-white/10 rounded-full shadow-[0_15px_35px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-all duration-300 mb-12"
      >
        <button
          onClick={onBack}
          className="text-[10px] font-mono uppercase tracking-[0.18em] font-bold text-neutral-400 hover:text-white transition-colors duration-200 flex items-center gap-2 cursor-pointer"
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
  );
}
