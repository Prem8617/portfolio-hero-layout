import { useState, ChangeEvent, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, X, Cpu, Layers, Globe, Star, Upload } from 'lucide-react';
import { getMediaItem, setMediaItem } from '../utils/mediaStore';

interface Project {
  id: string;
  num: string;
  title: string;
  category: string;
  discipline: string;
  year: string;
  image: string;
  shortDesc: string;
  tags: string[];
  challenge: string;
  solution: string;
  process: string[];
  metrics: string[];
}

const PROJECTS_DATA: Project[] = [
  {
    id: 'justone',
    num: '01',
    title: 'Justone — Focus Companion',
    category: 'digital',
    discipline: 'Mobile App & Interaction Design',
    year: '2026',
    image: '/src/assets/images/justone_android_1781453480982.jpg',
    shortDesc: 'A minimalist task management system and mobile application designed to help users focus on one primary objective at a time.',
    tags: ['Mobile App', 'Interaction', 'Productivity', 'Figma'],
    challenge: 'In an era of relentless notifications and multi-tasking, productivity tools often add to the mental clutter. The challenge lay in creating a workflow that limits cognitive load and helps users block out daily distractions.',
    solution: 'Justone reduces the standard cluttered task dashboard into a singular, highly focused active state. By integrating a clean, tactile mobile layout and deliberate interaction design, users are guided toward visual isolation of single objectives.',
    process: [
      'Circadian Rhythm Study: Evaluated cognitive peak performance windows to establish custom visual triggers during active focus sessions.',
      'Interface Minimization: Iterated on wireframes to strip away secondary visual panels, leading to the "One Task, Full Focus" interface layout.',
      'Tactile Animation Tuning: Crafted spring-physics micro-behaviors for marking tasks complete, providing physical-like satisfaction of checking off items.',
    ],
    metrics: ['85% of users reported sustained focus of over 45 minutes', 'Reduced stress indices through zero-notification modes', 'Voted top minimalist workflow interface of the season'],
  },
  {
    id: 'vellum',
    num: '02',
    title: 'DRIFT — CINEMATIC AI FILM',
    category: 'digital',
    discipline: 'Cinematic AI Film',
    year: '2026',
    image: '/src/assets/images/drift_hero_final_replica_1781764660374.jpg',
    shortDesc: 'A visual experiment blending AI filmmaking with emotional storytelling.',
    tags: ['AI Film', 'Cinematography', 'Storytelling', 'Motion Design'],
    challenge: 'Traditional cinema is constrained by physical production limitations, while early AI filmmaking often lacks visual consistency, emotional depth, and intentional human direction.',
    solution: 'Drift bridges the gap between machine generation and cinematic intentionality. By utilizing custom control networks to lock character features, fluid style embeddings, and emotional color curves, the project crafts a cohesive visual universe.',
    process: [
      'Temporal Alignment: Developed modular keyframe structures to enforce consistent character features and textures across generated sequences.',
      'Acoustic Integration: Pair dynamically generated score motifs with specific character motions to construct a continuous emotional cadence.',
      'Atmospheric Color Calibration: Programmed emotional color pass curves directly onto model outputs to shift gradients dynamically as the narrative mood pivots.',
    ],
    metrics: ['Awarded Best Creative Direction at SynthFest', 'Cohesive character generation index of over 94%', 'Praised for pacing and visual continuity across scenes'],
  },
  {
    id: 'arko',
    num: '03',
    title: 'Etihad Airways Mobile Redesign',
    category: 'digital',
    discipline: 'Aviation Interaction & Motion Design',
    year: '2026',
    image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=85',
    shortDesc: 'A luxury first mobile redesign crafted to make flight booking feel effortless, modern, and intelligent.',
    tags: ['Interaction Design', 'Cinematic Motion', 'Mobile App', 'Aviation'],
    challenge: 'Traditional airline booking interfaces are often cluttered, complex, and sterile, failing to translate the physical luxury of premium-class terminal lounges and cabins into digital touchpoints.',
    solution: 'A bespoke, high-contrast visual design and motion sequence language. By utilizing smooth interactive viewport transitions, physical-realistic flight selections, and integrated cinematic sequence walkthroughs, the companion app elevates booking into a premier aesthetic.',
    process: [
      'Luxury Brand Synthesis: Evaluated flight cabin aesthetic structures and premium design values to establish high-fidelity color profiles and Space Grotesk layout alignments.',
      'Cinematic Interaction Flow: Architected continuous screen transitions, easing curves, and frame progressions for seat selection and cabin configuration phases.',
      'End-to-End Walkthrough Motion: Structured live interaction recordings and multi-frame motion previews to test passenger booking pathways synchronously.',
    ],
    metrics: ['Unanimous design approval for cabin choose flow', 'Fluid interaction transition performance across all pages', '37 premium cinematic frame assets curated into sequence'],
  },
  {
    id: 'elderly-care',
    num: '04',
    title: 'Elderly Care Connect',
    category: 'digital',
    discipline: 'UX/UI Case Study',
    year: '2025',
    image: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=1000&q=85',
    shortDesc: 'Designing a more accessible and comfortable digital experience for elderly users.',
    tags: ['UX/UI Redesign', 'Accessibility', 'Cognitive Strategy', 'Figma'],
    challenge: 'Existing healthcare portals often overwhelm seniors with cluttered visual noise, micro-typographic sizing, and multi-nested navigation flows.',
    solution: 'Architected a gorgeous high-contrast visual interface using large motor-friendly touch targets, simplified logical schedules, and AAA font sizing limits.',
    process: [
      'User Research & Age Synthesis: Analyzed cognitive and visual processing barriers for senior cohorts aged 65 to 81.',
      'Visual Transformation & Spacing: Rebuilt core dashboards using flat, single-tier hierarchy views with absolute contrast assurance.',
      'Empirical Usability Validation: Measured completion speeds and error margins on complex appointment routing stages.'
    ],
    metrics: ['WCAG AAA Contrast Compliance', '48% Reduction in cognitive load indices', '95% Task Success Rate over previous workflow']
  }
];

const migrateArkoProject = (list: Project[]): Project[] => {
  let updated = list.map(p => {
    if (p.id === 'arko') {
      return {
        ...p,
        title: 'Etihad Airways Mobile Redesign',
        category: 'digital',
        discipline: 'Aviation Interaction & Motion Design',
        shortDesc: 'A luxury first mobile redesign crafted to make flight booking feel effortless, modern, and intelligent.',
        tags: ['Interaction Design', 'Cinematic Motion', 'Mobile App', 'Aviation'],
        challenge: 'Traditional airline booking interfaces are often cluttered, complex, and sterile, failing to translate the physical luxury of premium-class terminal lounges and cabins into digital touchpoints.',
        solution: 'A bespoke, high-contrast visual design and motion sequence language. By utilizing smooth interactive viewport transitions, physical-realistic flight selections, and integrated cinematic sequence walkthroughs, the companion app elevates booking into a premier aesthetic.',
        process: [
          'Luxury Brand Synthesis: Evaluated flight cabin aesthetic structures and premium design values to establish high-fidelity color profiles and Space Grotesk layout alignments.',
          'Cinematic Interaction Flow: Architected continuous screen transitions, easing curves, and frame progressions for seat selection and cabin configuration phases.',
          'End-to-End Walkthrough Motion: Structured live interaction recordings and multi-frame motion previews to test passenger booking pathways synchronously.',
        ],
        metrics: [
          'Unanimous design approval for cabin choose flow', 
          'Fluid interaction transition performance across all pages', 
          '37 premium cinematic frame assets curated into sequence'
        ]
      };
    }
    if (p.id === 'elderly-care') {
      return {
        ...p,
        title: 'Elderly Care Connect',
        category: 'digital',
        discipline: 'UX/UI Case Study',
        year: '2025',
        shortDesc: 'Designing a more accessible and comfortable digital experience for elderly users.',
        tags: ['UX/UI Redesign', 'Accessibility', 'Cognitive Strategy', 'Figma'],
        challenge: 'Existing healthcare portals often overwhelm seniors with cluttered visual noise, micro-typographic sizing, and multi-nested navigation flows.',
        solution: 'Architected a gorgeous high-contrast visual interface using large motor-friendly touch targets, simplified logical schedules, and AAA font sizing limits.',
        process: [
          'User Research & Age Synthesis: Analyzed cognitive and visual processing barriers for senior cohorts aged 65 to 81.',
          'Visual Transformation & Spacing: Rebuilt core dashboards using flat, single-tier hierarchy views with absolute contrast assurance.',
          'Empirical Usability Validation: Measured completion speeds and error margins on complex appointment routing stages.'
        ],
        metrics: ['WCAG AAA Contrast Compliance', '48% Reduction in cognitive load indices', '95% Task Success Rate over previous workflow']
      };
    }
    return p;
  });

  if (!updated.some(p => p.id === 'elderly-care')) {
    const elderlyCare = PROJECTS_DATA.find(p => p.id === 'elderly-care');
    if (elderlyCare) {
      updated.push(elderlyCare);
    }
  }
  return updated;
};

interface FeaturedWorkProps {
  onExploreJustone: () => void;
  onExploreDrift?: () => void;
  onExploreEtihad?: () => void;
  onExploreElderlyCare?: () => void;
}

export default function FeaturedWork({ onExploreJustone, onExploreDrift, onExploreEtihad, onExploreElderlyCare }: FeaturedWorkProps) {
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

  const [activeFilter, setActiveFilter] = useState<'all' | 'digital' | 'physical'>('all');

  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem('portfolio_projects_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return migrateArkoProject(parsed);
        }
      }
    } catch (e) {
      console.error(e);
    }
    return PROJECTS_DATA;
  });

  // Load custom portfolio data persistently on mount
  useEffect(() => {
    async function loadCustomProjects() {
      try {
        const dbProjects = await getMediaItem<Project[]>('portfolio_projects_data');
        if (dbProjects && Array.isArray(dbProjects) && dbProjects.length > 0) {
          const migrated = migrateArkoProject(dbProjects);
          setProjects(migrated);
          // Sync corrected titles back to db and local storage persistent states
          await setMediaItem('portfolio_projects_data', migrated);
          try {
            localStorage.setItem('portfolio_projects_data', JSON.stringify(migrated));
          } catch (e) {}
        }
      } catch (err) {
        console.warn('Failed to load projects from DB', err);
      }
    }
    loadCustomProjects();
  }, []);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>, projectId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        const updatedProjects = projects.map((p) => {
          if (p.id === projectId) {
            return { ...p, image: dataUrl };
          }
          return p;
        });
        setProjects(updatedProjects);
        try {
          // Attempt localStorage for instant CJS synchronous reads
          try {
            localStorage.setItem('portfolio_projects_data', JSON.stringify(updatedProjects));
          } catch (e) {
            // Silence localStorage quota errors quietly
          }
          // Always commit to the limitless IndexedDB
          await setMediaItem('portfolio_projects_data', updatedProjects);
        } catch (err) {
          console.error('Failed to save updated projects', err);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const filteredProjects = projects.filter((project) => {
    if (activeFilter === 'all') return true;
    return project.category === activeFilter;
  });

  return (
    <section 
      id="featured-work" 
      className="relative w-full bg-[#050505] text-white border-t border-white/5 py-24 sm:py-32 overflow-hidden"
    >
      {/* Decorative subtle ambient lights */}
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-orange-500/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-[#ff6a00]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-24 items-start items-stretch">
          
          {/* Left Column: Heading, intro paragraph, and interactive filter buttons (sticky for desktop layout rhythm) */}
          <div className="w-full lg:w-[320px] shrink-0 flex flex-col justify-between pt-2">
            <div className="space-y-8 lg:sticky lg:top-12">
              
              {/* Premium Pill tag */}
              <div className="inline-flex">
                <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-orange-500 bg-orange-500/10 px-3.5 py-1.5 rounded-full border border-orange-500/20 font-semibold leading-none">
                  ⚡ FEATURED WORK
                </span>
              </div>
              
              {/* Very large bold editorial heading */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <span className="block text-[11px] font-mono text-neutral-500 tracking-widest uppercase">WORK 01 //</span>
                  <h2 className="text-3xl sm:text-4xl font-black font-display tracking-tight leading-[0.95] text-white select-none uppercase">
                    MY<br />
                    <span className="text-orange-500">PROJECTS</span>
                  </h2>
                </div>

                {/* Minimal and human-first supporting text */}
                <p className="text-sm font-sans text-neutral-450 leading-relaxed font-normal max-w-sm drop-shadow-sm">
                  Designing experiences that are simple, useful, and human-first.
                </p>
              </div>


            </div>
          </div>

          {/* Right Column: Dynamic streams/grids of featured project items */}
          <div className="flex-1 space-y-20 lg:space-y-28">
            {filteredProjects.length === 0 ? (
              <div className="py-24 text-center rounded-2xl border border-dashed border-white/10 bg-[#080808]">
                <p className="text-sm text-neutral-500 font-mono">NO PROJECTS FOUND FOR THIS RANGE</p>
              </div>
            ) : (
              filteredProjects.map((project, idx) => (
                <div 
                  key={project.id}
                  id={`project-card-${project.id}`}
                  onClick={() => {
                    const isJustone = project.id === 'justone';
                    const isEtihad = project.id === 'arko' || project.id === 'etihad' || project.title.toLowerCase().includes('etihad');
                    const isElderlyCare = project.id === 'elderly-care' || project.title.toLowerCase().includes('elderly');
                    const isDriftOrCinema = project.id === 'vellum' || project.id === 'drift' || project.title.toLowerCase().includes('cinema') || project.title.toLowerCase().includes('drift');
                    
                    if (isJustone && onExploreJustone) {
                      onExploreJustone();
                    } else if (isEtihad && onExploreEtihad) {
                      onExploreEtihad();
                    } else if (isElderlyCare && onExploreElderlyCare) {
                      onExploreElderlyCare();
                    } else if (onExploreDrift) {
                      onExploreDrift();
                    }
                  }}
                  className="group relative cursor-pointer block focus:outline-hidden"
                >
                  {/* Subtle index tag top annotation */}
                  <div className="flex justify-between items-end border-b border-white/10 pb-3 mb-6 transition-colors duration-300 group-hover:border-orange-500/30">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-orange-500 font-bold">{project.num}</span>
                      <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                        // {project.discipline}
                      </span>
                    </div>
                  </div>

                  {/* Visual container wrapper */}
                  <div className="relative aspect-[16/10] sm:aspect-[16/9.5] w-full overflow-hidden rounded-2xl bg-[#090909] border border-white/5 shadow-2xl transition-all duration-500 group-hover:border-orange-500/40 group-hover:shadow-[0_20px_50px_rgba(255,106,0,0.12)]">
                    {/* Hover Overlay Vignette */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-20 z-10 transition-opacity duration-300 group-hover:opacity-50" />
                    
                    {/* Cover Photo */}
                    <img
                      referrerPolicy="no-referrer"
                      src={project.image}
                      alt={project.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out scale-100 group-hover:scale-[1.03] opacity-95 group-hover:opacity-100"
                    />

                    {/* Clean Uploader Badge */}
                    {isEditMode && (
                      <label 
                        className="absolute top-4 left-4 z-40 bg-black/80 hover:bg-orange-500 text-neutral-300 hover:text-black border border-white/10 hover:border-transparent px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-[0.1em] font-bold transition-all duration-200 flex items-center gap-1.5 backdrop-blur-md cursor-pointer pointer-events-auto"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Image</span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => handleImageUpload(e, project.id)} 
                        />
                      </label>
                    )}

                    {/* Interactive Cursor Indicator (Floating Badge Overlay with soft glow & lighting shine) */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20">
                      <motion.div 
                        whileHover={{ 
                          scale: 1.08,
                          boxShadow: "0 20px 40px rgba(249, 115, 22, 0.4), 0 0 30px rgba(249, 115, 22, 0.15)"
                        }}
                        transition={{ type: "spring", stiffness: 380, damping: 25 }}
                        className="relative overflow-hidden px-6 py-3.5 rounded-xl bg-orange-500 text-black text-xs font-bold font-mono uppercase tracking-widest flex items-center gap-2 border border-orange-400 group/btn shadow-xl"
                      >
                        {/* Shimmer light effect sweeping across the button */}
                        <motion.div 
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent z-0"
                          initial={{ x: "-100%" }}
                          whileHover={{ x: "100%" }}
                          transition={{ duration: 0.8, ease: "easeInOut" }}
                        />
                        
                        <span className="relative z-10">EXPLORE</span>
                        <ArrowUpRight className="w-4 h-4 stroke-[2.5] relative z-10" />
                      </motion.div>
                    </div>

                    {/* Quick mobile interactive cue */}
                    <div className="absolute bottom-4 right-4 sm:hidden z-20">
                      <span className="px-2 py-1 rounded bg-[#050505]/90 border border-neutral-800 text-[9px] text-orange-500 font-mono tracking-wider font-bold">
                        TAP TO VIEW
                      </span>
                    </div>
                  </div>

                  {/* Title and Short Description */}
                  <div className="mt-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="space-y-2">
                      <h3 className="text-2xl sm:text-3xl font-display font-semibold text-white tracking-tight leading-tight group-hover:text-orange-500 transition-colors duration-300 uppercase">
                        {project.title}
                      </h3>
                      <p className="text-sm font-sans text-neutral-400 leading-relaxed font-normal max-w-2xl">
                        {project.shortDesc}
                      </p>
                    </div>

                    {/* Mini tags container */}
                    <div className="flex flex-wrap gap-1.5 shrink-0 pt-1">
                      {project.tags.slice(0, 3).map((tag) => (
                        <span 
                          key={tag}
                          className="px-2.5 py-0.5 rounded-md bg-white/5 border border-white/5 text-[10px] font-mono text-neutral-400 leading-none"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Custom animated footer rule exactly corresponding back to reference */}
                  <div className="mt-8 flex justify-start items-center">
                    <span className="text-xs font-mono text-neutral-500 font-medium group-hover:text-orange-500 transition-colors duration-300 inline-flex items-center gap-1.5">
                      {project.id === 'justone' || project.id === 'arko' || project.id === 'vellum' || project.id === 'elderly-care' || project.title.toLowerCase().includes('etihad') || project.title.toLowerCase().includes('drift') || project.title.toLowerCase().includes('elderly') ? 'Explore Interactive Case Study' : 'View System Overview'}
                      <span className="text-orange-500 translate-x-0 group-hover:translate-x-1 transition-transform duration-300">→</span>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      </div>

    </section>
  );
}
