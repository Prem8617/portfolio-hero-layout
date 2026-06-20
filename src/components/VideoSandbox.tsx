import React, { useEffect } from 'react';

interface VideoSandboxProps {
  onBack: () => void;
  videoUrl: string;
  setVideoUrl: React.Dispatch<React.SetStateAction<string>>;
  videoName: string | null;
  setVideoName: React.Dispatch<React.SetStateAction<string | null>>;
}

export default function VideoSandbox({ 
  onBack,
  videoUrl,
  setVideoUrl,
  videoName,
  setVideoName
}: VideoSandboxProps) {
  
  // Scroll to top on mount to preserve page scroll behavior
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div id="video-sandbox-page" className="min-h-screen bg-[#050505] text-[#FCFBF9] font-sans antialiased flex flex-col w-full">
      {/* Cinematic Minimal Top Bar */}
      <header 
        id="video-sandbox-header"
        style={{
          background: '#000000',
          height: '72px',
          borderBottom: '1px solid rgba(255,255,255,0.05)'
        }}
        className="w-full relative z-50 flex items-center shrink-0"
      >
        <div id="header-container" className="max-w-[1400px] mx-auto w-full px-6 md:px-12 flex items-center justify-between">
          {/* Left section: ← PORTFOLIO clickable back button */}
          <button
            id="back-to-portfolio-button"
            onClick={onBack}
            style={{
              fontWeight: 600,
              letterSpacing: '0.12em',
              fontSize: '12px',
              color: 'rgba(255,255,255,0.75)'
            }}
            className="uppercase tracking-[0.12em] hover:text-white font-semibold transition-colors duration-200 cursor-pointer text-left focus:outline-none flex items-center"
          >
            ← PORTFOLIO
          </button>

          {/* Right section: • WALKTHROUGH */}
          <div
            id="walkthrough-label"
            style={{
              fontWeight: 600,
              letterSpacing: '0.12em',
              fontSize: '12px',
              color: '#C47B32'
            }}
            className="uppercase tracking-[0.12em]"
          >
            • WALKTHROUGH
          </div>
        </div>
      </header>

      {/* Clean canvas area */}
      <main id="video-sandbox-canvas" className="flex-grow w-full flex items-center justify-center bg-[#050505]">
        {/* Subtle cinematic frame placeholder */}
        <div
          id="project-editor-placeholder"
          style={{
            border: '1px dashed rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.01)',
            height: '75vh',
            width: '90%',
            borderRadius: '24px'
          }}
          className="flex items-center justify-center text-center p-6 max-w-[1280px]"
        >
          <span
            id="placeholder-text"
            style={{
              color: 'rgba(255,255,255,0.22)',
              fontSize: '16px',
              fontWeight: 300,
              letterSpacing: '0.05em'
            }}
            className="font-light uppercase tracking-wider"
          >
            Start building your new project here
          </span>
        </div>
      </main>
    </div>
  );
}
