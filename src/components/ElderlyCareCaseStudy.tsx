import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Sparkles, Upload } from 'lucide-react';
import { saveImageToDB, loadImageFromDB } from '../utils/imageStore';

interface ElderlyCareCaseStudyProps {
  onBack: () => void;
}

interface ImageSlotProps {
  label: string;
  imageValue: string | null;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isEditMode: boolean;
}

function ImageSlot({ label, imageValue, onUpload, isEditMode }: ImageSlotProps) {
  // If not in editor mode and no image uploaded yet, do not render empty dotted placeholders for visitors
  if (!imageValue && !isEditMode) {
    return null;
  }

  return (
    <div className="relative z-10 w-full rounded-3xl overflow-hidden mt-2">
      {imageValue ? (
        <div className="group/img relative w-full overflow-hidden rounded-3xl border border-white/10 bg-[#0e0e0e] transition-all duration-300">
          <img 
            referrerPolicy="no-referrer"
            src={imageValue} 
            alt={label} 
            className="w-full h-auto block"
          />
          {/* Elegant backdrop blur overlay to change the illustration (shown ONLY in Editor mode) */}
          {isEditMode && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
              <label className="bg-[#ff5a00] hover:bg-[#ff6c12] text-black text-xs md:text-sm font-bold tracking-wider py-3.5 px-7 rounded-xl shadow-[0_0_30px_rgba(255,90,0,0.4)] transition-all duration-300 cursor-pointer flex items-center gap-2 uppercase select-none active:scale-95">
                <Upload className="w-4 h-4 stroke-[2.5]" />
                <span>Change Image</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={onUpload} 
                />
              </label>
            </div>
          )}
        </div>
      ) : (
        <div className="relative w-full h-[320px] rounded-3xl border border-dashed border-white/10 bg-neutral-900/[0.15] flex items-center justify-center group hover:border-orange-500/20 transition-all duration-500">
          <label className="bg-[#ff5a00] hover:bg-[#ff6c12] text-black text-xs md:text-sm font-bold tracking-wider py-4 px-8 rounded-xl shadow-[0_0_30px_rgba(255,90,0,0.35)] hover:shadow-[0_0_40px_rgba(255,90,0,0.5)] transition-all duration-300 cursor-pointer flex items-center gap-2.5 uppercase select-none active:scale-95">
            <Upload className="w-4 h-4 stroke-[2.5]" />
            <span>Upload Frame Image</span>
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={onUpload} 
            />
          </label>
        </div>
      )}
    </div>
  );
}

export default function ElderlyCareCaseStudy({ onBack }: ElderlyCareCaseStudyProps) {
  const [projectImage, setProjectImage] = useState<string | null>(null);
  const [projectImage2, setProjectImage2] = useState<string | null>(null);
  const [projectImage3, setProjectImage3] = useState<string | null>(null);
  const [projectImage4, setProjectImage4] = useState<string | null>(null);
  const [projectImage5, setProjectImage5] = useState<string | null>(null);
  const [projectImage6, setProjectImage6] = useState<string | null>(null);
  const [projectImage7, setProjectImage7] = useState<string | null>(null);
  const [projectImage8, setProjectImage8] = useState<string | null>(null);
  const [projectImage9, setProjectImage9] = useState<string | null>(null);
  const [projectImage10, setProjectImage10] = useState<string | null>(null);

  // Only enable edit mode if specifically unlocked via URL parameter (e.g. ?edit=true or ?editor=true) or on local dev hostnames
  const [isEditMode] = useState<boolean>(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      return (
        searchParams.get('edit') === 'true' || 
        searchParams.get('editor') === 'true' || 
        searchParams.get('admin') === 'true' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1'
      );
    } catch {
      return false;
    }
  });

  // Load all images asynchronously on mount from IndexedDB (with localStorage fallback)
  useEffect(() => {
    const loadPersistentImages = async () => {
      const keys: Array<{ stateSetter: (val: string | null) => void; storeKey: string }> = [
         { stateSetter: setProjectImage, storeKey: 'elderly_care_img_1' },
         { stateSetter: setProjectImage2, storeKey: 'elderly_care_img_2' },
         { stateSetter: setProjectImage3, storeKey: 'elderly_care_img_3' },
         { stateSetter: setProjectImage4, storeKey: 'elderly_care_img_4' },
         { stateSetter: setProjectImage5, storeKey: 'elderly_care_img_5' },
         { stateSetter: setProjectImage6, storeKey: 'elderly_care_img_6' },
         { stateSetter: setProjectImage7, storeKey: 'elderly_care_img_7' },
         { stateSetter: setProjectImage8, storeKey: 'elderly_care_img_8' },
         { stateSetter: setProjectImage9, storeKey: 'elderly_care_img_9' },
         { stateSetter: setProjectImage10, storeKey: 'elderly_care_img_10' },
      ];

      for (const item of keys) {
        try {
          // 1. Try to read from robust IndexedDB first
          const dbVal = await loadImageFromDB(item.storeKey);
          if (dbVal) {
            item.stateSetter(dbVal);
          } else {
            // 2. If not found in IndexedDB, look in localStorage fallback
            const localVal = localStorage.getItem(item.storeKey);
            if (localVal) {
              item.stateSetter(localVal);
              // Migrate it to IndexedDB so it's safely stored there too
              await saveImageToDB(item.storeKey, localVal);
            }
          }
        } catch (err) {
          console.error("Failed to load image " + item.storeKey, err);
        }
      }
    };

    loadPersistentImages();
  }, []);

  const handleImageUpload = (
    key: 'project' | 'project2' | 'project3' | 'project4' | 'project5' | 'project6' | 'project7' | 'project8' | 'project9' | 'project10', 
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          const resultStr = event.target.result as string;
          
          let dbKey = '';
          if (key === 'project') {
            setProjectImage(resultStr);
            dbKey = 'elderly_care_img_1';
          } else if (key === 'project2') {
            setProjectImage2(resultStr);
            dbKey = 'elderly_care_img_2';
          } else if (key === 'project3') {
            setProjectImage3(resultStr);
            dbKey = 'elderly_care_img_3';
          } else if (key === 'project4') {
            setProjectImage4(resultStr);
            dbKey = 'elderly_care_img_4';
          } else if (key === 'project5') {
            setProjectImage5(resultStr);
            dbKey = 'elderly_care_img_5';
          } else if (key === 'project6') {
            setProjectImage6(resultStr);
            dbKey = 'elderly_care_img_6';
          } else if (key === 'project7') {
            setProjectImage7(resultStr);
            dbKey = 'elderly_care_img_7';
          } else if (key === 'project8') {
            setProjectImage8(resultStr);
            dbKey = 'elderly_care_img_8';
          } else if (key === 'project9') {
            setProjectImage9(resultStr);
            dbKey = 'elderly_care_img_9';
          } else if (key === 'project10') {
            setProjectImage10(resultStr);
            dbKey = 'elderly_care_img_10';
          }

          if (dbKey) {
            try {
              // Save to unlimited browser-level IndexedDB store
              await saveImageToDB(dbKey, resultStr);
              // Also dry-save to localStorage fallback as light insurance
              try {
                localStorage.setItem(dbKey, resultStr);
              } catch (quotaErr) {
                // Ignore safe quota warnings
              }
            } catch (err) {
              console.error('Failed to save presentation asset image', err);
            }
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[#050505] text-neutral-300 font-sans selection:bg-[#ff5a00] selection:text-black pb-28 relative"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60 pointer-events-none z-0" />

      <header className="w-full border-b border-white/5 py-4 z-40 relative bg-[#050505]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
          <button
            onClick={onBack}
            className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full hover:bg-white/5 border border-transparent hover:border-white/5 text-xs font-mono tracking-wider transition-all duration-300 font-semibold cursor-pointer text-neutral-300 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-neutral-500" />
            <span>PORTFOLIO</span>
          </button>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5 text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff5a00] animate-pulse"></span>
              <span>ELDERLY CARE PROJECT</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 md:px-12 mt-12 space-y-8">
        
        <section id="elderly-hero" className="max-w-3xl space-y-6 relative z-10 pb-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#ff5a00]/10 border border-[#ff5a00]/20 text-[#ff5a00] text-[10px] font-mono uppercase tracking-widest font-bold">
            <Sparkles className="w-3 h-3" />
            <span>UX/UI System Redesign Case Study</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-semibold text-white tracking-tight leading-tight uppercase">
            Elderly Care Connect
          </h1>
          
          <p className="text-lg md:text-xl text-neutral-400 leading-relaxed font-light">
            Designing a more accessible and comfortable digital experience for elderly users.
          </p>
        </section>

        {/* IMAGE SLOTS WITH PREMIUM EDITORIAL CONNECTIONS */}
        <div className="space-y-6 pt-6 border-t border-white/5">
          <ImageSlot 
            label="Elderly Care Presentation Asset 01" 
            imageValue={projectImage} 
            isEditMode={isEditMode}
            onUpload={(e) => handleImageUpload('project', e)} 
          />
          <ImageSlot 
            label="Elderly Care Presentation Asset 02" 
            imageValue={projectImage2} 
            isEditMode={isEditMode}
            onUpload={(e) => handleImageUpload('project2', e)} 
          />
          <ImageSlot 
            label="Elderly Care Presentation Asset 03" 
            imageValue={projectImage3} 
            isEditMode={isEditMode}
            onUpload={(e) => handleImageUpload('project3', e)} 
          />
          <ImageSlot 
            label="Elderly Care Presentation Asset 04" 
            imageValue={projectImage4} 
            isEditMode={isEditMode}
            onUpload={(e) => handleImageUpload('project4', e)} 
          />
          <ImageSlot 
            label="Elderly Care Presentation Asset 05" 
            imageValue={projectImage5} 
            isEditMode={isEditMode}
            onUpload={(e) => handleImageUpload('project5', e)} 
          />
          <ImageSlot 
            label="Elderly Care Presentation Asset 06" 
            imageValue={projectImage6} 
            isEditMode={isEditMode}
            onUpload={(e) => handleImageUpload('project6', e)} 
          />
          <ImageSlot 
            label="Elderly Care Presentation Asset 07" 
            imageValue={projectImage7} 
            isEditMode={isEditMode}
            onUpload={(e) => handleImageUpload('project7', e)} 
          />
          <ImageSlot 
            label="Elderly Care Presentation Asset 08" 
            imageValue={projectImage8} 
            isEditMode={isEditMode}
            onUpload={(e) => handleImageUpload('project8', e)} 
          />
          <ImageSlot 
            label="Elderly Care Presentation Asset 09" 
            imageValue={projectImage9} 
            isEditMode={isEditMode}
            onUpload={(e) => handleImageUpload('project9', e)} 
          />
          <ImageSlot 
            label="Elderly Care Presentation Asset 10" 
            imageValue={projectImage10} 
            isEditMode={isEditMode}
            onUpload={(e) => handleImageUpload('project10', e)} 
          />
        </div>

      </div>
    </motion.div>
  );
}
