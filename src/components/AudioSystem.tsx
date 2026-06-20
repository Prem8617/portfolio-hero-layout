import React, { useState, useEffect } from 'react';
import { audioSynth, SoundType } from '../utils/audioSynth';
import { Volume2, VolumeX, Music, HelpCircle, ShieldAlert } from 'lucide-react';

interface AudioSystemProps {
  onSoundChange: (sound: SoundType) => void;
  activeSound: SoundType;
}

export default function AudioSystem({ onSoundChange, activeSound }: AudioSystemProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.4);
  const [needsClickToStart, setNeedsClickToStart] = useState(false);

  // Soundscape items matching synthesis models
  const soundscapes = [
    { id: 'brownian' as SoundType, label: 'Brown Noise', desc: 'Warm structural low frequencies to lock focus' },
    { id: 'cosmic' as SoundType, label: 'Cosmic Drone', desc: 'Procedural delta chord sweep for mental calm' },
    { id: 'binaural' as SoundType, label: 'Focus Binaural', desc: '10Hz alpha waves to synchronize focus' },
    { id: 'rain' as SoundType, label: 'Forest Rain', desc: 'Subtle water drops & randomized wind gusts' },
  ];

  useEffect(() => {
    // Check if state is suspended (audio autoplay policies)
    const ctx = (audioSynth as any).ctx;
    if (ctx && ctx.state === 'suspended') {
      setNeedsClickToStart(true);
    }
  }, [activeSound]);

  const handleSelectSound = (soundId: SoundType) => {
    try {
      if (activeSound === soundId) {
        audioSynth.stopAll();
        onSoundChange('off');
        setIsPlaying(false);
      } else {
        localStorage.setItem('has_played_sound', 'true');
        audioSynth.play(soundId);
        onSoundChange(soundId);
        setIsPlaying(true);
        setNeedsClickToStart(false);
      }
    } catch (err) {
      console.warn("Audio Context init blocked by browser policy:", err);
      setNeedsClickToStart(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    audioSynth.setVolume(val);
  };

  const handleToggleMute = () => {
    if (volume > 0) {
      audioSynth.setVolume(0);
      setVolume(0);
    } else {
      audioSynth.setVolume(0.4);
      setVolume(0.4);
    }
  };

  return (
    <div id="audio-console" className="bg-white/[0.02] border border-white/5 md:border-white/[0.04] rounded-2xl p-6 shadow-2xl tracking-normal text-left max-w-sm w-full mx-auto relative overflow-hidden group">
      {/* Background soft lighting shine */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/[0.03] rounded-full blur-2xl group-hover:bg-orange-500/[0.05] transition-colors pointer-events-none" />
      
      {/* Console Header */}
      <div className="flex items-center justify-between mb-4 border-b border-white/[0.05] pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center">
            <Music className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="block text-[8px] font-mono text-neutral-500 uppercase tracking-widest font-black leading-none">CRAFT CORE</span>
            <h4 className="text-[11px] font-display font-medium text-white tracking-wider uppercase pt-0.5">Focus Sound Console</h4>
          </div>
        </div>
        
        {/* Dynamic playing visual ripple indicator */}
        {activeSound !== 'off' && (
          <div className="flex items-end gap-0.5 h-4 px-1">
            <span className="w-0.5 bg-orange-500 rounded-full animate-pulse h-2.5" style={{ animationDelay: '0.1s' }}></span>
            <span className="w-0.5 bg-orange-500 rounded-full animate-pulse h-3.5" style={{ animationDelay: '0.3s' }}></span>
            <span className="w-0.5 bg-orange-500 rounded-full animate-pulse h-1.5" style={{ animationDelay: '0s' }}></span>
            <span className="w-0.5 bg-orange-500 rounded-full animate-pulse h-3" style={{ animationDelay: '0.2s' }}></span>
          </div>
        )}
      </div>

      {/* Policy warning for click trigger if blocked */}
      {needsClickToStart && (
        <div className="mb-4 bg-orange-500/10 border border-orange-500/25 p-3 rounded-lg flex items-start gap-2 text-[10px] text-orange-200">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5 text-orange-400" />
          <span>Click a soundscape option below to activate browser audio permission.</span>
        </div>
      )}

      {/* Procedural Sound Grid list */}
      <div className="space-y-2">
        {soundscapes.map((sound) => {
          const isActive = activeSound === sound.id;
          return (
            <button
              key={sound.id}
              onClick={() => handleSelectSound(sound.id)}
              className={`w-full text-left p-3 rounded-xl border transition-all duration-300 pointer-events-auto cursor-pointer relative overflow-hidden group flex items-start justify-between select-none ${
                isActive
                  ? 'bg-orange-500/10 border-orange-500/45 shadow-[0_10px_20px_rgba(249,115,22,0.06)]'
                  : 'bg-transparent border-white/[0.04] hover:bg-white/[0.02] hover:border-white/[0.1]'
              }`}
            >
              <div className="space-y-1 max-w-[85%]">
                <div className="flex items-center gap-2">
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping"></span>}
                  <span className={`text-xs font-sans font-bold ${isActive ? 'text-orange-500' : 'text-neutral-200'}`}>
                    {sound.label}
                  </span>
                </div>
                <p className="text-[9px] text-neutral-400 font-light leading-snug">
                  {sound.desc}
                </p>
              </div>

              {/* Minimal text-status */}
              <span className={`text-[8px] font-mono tracking-widest uppercase mt-0.5 ${isActive ? 'text-orange-500 font-bold' : 'text-neutral-600'}`}>
                {isActive ? 'ACTIVE' : 'SELECT'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Volume slider control element */}
      <div className="mt-4 pt-3.5 border-t border-white/[0.04]">
        <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400 uppercase tracking-widest mb-2 px-1">
          <span>VOLUME CONTROLLER</span>
          <span>{Math.round(volume * 100)}%</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleMute}
            className="p-1.5 rounded-md hover:bg-white/5 text-neutral-400 hover:text-white transition-colors cursor-pointer pointer-events-auto"
          >
            {volume > 0 ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-orange-500" />}
          </button>
          
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={handleVolumeChange}
            className="flex-1 h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-orange-500 hover:accent-orange-400 transition-colors pointer-events-auto"
            style={{ WebkitAppearance: 'none' }}
          />
        </div>
      </div>

      <div className="mt-3 text-center text-[7.5px] font-mono text-neutral-600">
        <span>Binaural beats require headphones for alpha syncing.</span>
      </div>
    </div>
  );
}
