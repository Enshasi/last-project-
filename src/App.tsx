import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import React, { useRef, useEffect, useState, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll } from "@react-three/drei";
import * as THREE from 'three';
import { 
  Eye, 
  ArrowRight,
  Terminal,
  Activity,
  Cpu,
  Layers,
  Zap
} from "lucide-react";
import { InteractiveEyeScene } from "./components/InteractiveEyeScene";
import { CinematicPostProcessing } from "./components/CinematicPostProcessing";

const LoadingScreen = () => {
    return (
        <motion.div 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#020202] flex flex-col items-center justify-center"
        >
            <motion.div 
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="w-48 h-48 border border-brand-cyan/20 relative rounded-full flex items-center justify-center"
            >
                <div className="absolute inset-0 border-t-2 border-brand-cyan animate-spin" />
                <Eye className="text-brand-cyan shadow-[0_0_30px_cyan]" size={64} />
            </motion.div>
            <div className="mt-16 text-brand-cyan text-[14px] font-black tracking-[2em] uppercase ml-8 animate-pulse">
                INITIALIZING_EXP
            </div>
        </motion.div>
    );
};

const UIOverlay = () => {
    return (
        <div className="fixed inset-0 z-40 pointer-events-none overflow-hidden font-mono">
            {/* HUD Corners */}
            <div className="absolute top-12 left-12 w-24 h-24 border-t border-l border-brand-cyan/30" />
            <div className="absolute top-12 right-12 w-24 h-24 border-t border-r border-brand-cyan/30" />
            <div className="absolute bottom-12 left-12 w-24 h-24 border-b border-l border-brand-cyan/30" />
            <div className="absolute bottom-12 right-12 w-24 h-24 border-b border-r border-brand-cyan/30" />
            
            {/* Side Readouts */}
            <div className="absolute left-12 top-1/2 -translate-y-1/2 space-y-20 opacity-40">
                {[1, 2, 3].map(i => (
                    <div key={i} className="flex items-center gap-4">
                        <div className="w-1 h-12 bg-brand-cyan/20 overflow-hidden relative">
                            <motion.div 
                                animate={{ y: [-48, 48] }}
                                transition={{ duration: 1.5, delay: i * 0.3, repeat: Infinity }}
                                className="w-full h-1/2 bg-brand-cyan"
                            />
                        </div>
                        <div className="text-[10px] tracking-[0.5em] text-brand-cyan vertical-rl">
                            CH_{i}_SIGNAL
                        </div>
                    </div>
                ))}
            </div>

            {/* Bottom Metrics */}
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-24 opacity-20">
                <div className="flex flex-col items-center">
                    <span className="text-[8px] tracking-[1em] mb-2 uppercase">Integrity</span>
                    <div className="w-40 h-[1px] bg-white/20 relative">
                        <motion.div animate={{ scaleX: [1, 0.4, 1] }} transition={{ duration: 4, repeat: Infinity }} className="absolute inset-y-0 left-0 w-full bg-brand-cyan origin-left shadow-[0_0_10px_cyan]" />
                    </div>
                </div>
                <div className="flex flex-col items-center">
                    <span className="text-[8px] tracking-[1em] mb-2 uppercase">Transmission</span>
                    <div className="w-40 h-[1px] bg-white/20 relative">
                        <motion.div animate={{ opacity: [0.1, 1, 0.1] }} transition={{ duration: 0.2, repeat: Infinity }} className="absolute inset-y-0 left-0 w-full bg-brand-cyan origin-left" />
                    </div>
                </div>
            </div>
        </div>
    );
};

const Section = ({ title, desc, sub, progress, start, end }: any) => {
    // Standardize progress to a motion value even if undefined to prevent .get() errors
    const opacity = useTransform(progress || { get: () => 0 }, [start, (start + end) / 2, end], [0, 1, 0]);
    const y = useTransform(progress || { get: () => 0 }, [start, end], [100, -100]);
    const scale = useTransform(progress || { get: () => 0 }, [start, end], [0.8, 1.2]);

    return (
        <motion.div 
            style={{ opacity, y, scale }}
            className="h-screen w-full flex flex-col justify-center items-center px-12 md:px-24 text-center pointer-events-auto"
        >
            <div className="max-w-4xl relative">
                <motion.span className="text-brand-cyan text-[11px] font-black tracking-[1em] uppercase block mb-10 overflow-hidden">
                    <motion.div animate={{ x: ["-100%", "100%"] }} transition={{ duration: 2, repeat: Infinity }} className="h-px w-full bg-brand-cyan absolute top-1/2 left-0" />
                    <span className="relative z-10 bg-brand-dark px-4">{sub}</span>
                </motion.span>
                <h2 className="font-display text-[12vw] md:text-[10vw] font-black italic tracking-tighter uppercase leading-[0.7] mb-12 mix-blend-exclusion">
                    {title}
                </h2>
                <p className="text-white/40 text-sm md:text-lg font-medium leading-loose max-w-2xl mx-auto uppercase tracking-widest backdrop-blur-sm p-4">
                    {desc}
                </p>
            </div>
        </motion.div>
    );
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 3500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="bg-[#020202] min-h-screen text-white selection:bg-brand-cyan selection:text-brand-dark overflow-x-hidden no-scrollbar">
      <AnimatePresence>
        {loading && <LoadingScreen />}
      </AnimatePresence>

      <Suspense fallback={null}>
        <div className="fixed inset-0 z-0">
          <Canvas 
            shadows 
            dpr={[1, 2]}
            gl={{ 
              antialias: false, 
              powerPreference: "high-performance",
              alpha: true,
              stencil: false,
              depth: true,
              preserveDrawingBuffer: true
            }}
            onCreated={({ gl }) => {
              gl.setClearColor(new THREE.Color('#020202'), 1);
            }}
          >
            <ScrollControls pages={6} damping={0.15}>
               <InteractiveEyeScene />
               <CinematicPostProcessing />
               <Scroll html>
                  <main className="relative z-10 w-screen pointer-events-none">
                    
                    {/* Hero Section */}
                    <div className="h-screen w-full flex flex-col justify-center items-center pointer-events-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 3, delay: 0.5 }}
                            className="text-center"
                        >
                            <h1 className="font-display text-[18vw] md:text-[15vw] font-black leading-[0.7] tracking-tighter italic uppercase text-white mix-blend-difference selection:text-brand-cyan">
                                NEO_VIS<br />
                                <span className="text-brand-cyan shadow-[0_0_50px_cyan]">OPTICS</span>
                            </h1>
                            <div className="mt-20 flex flex-col items-center gap-10">
                                <div className="text-white/40 text-[10px] font-black tracking-[1.2em] uppercase animate-pulse">
                                    Scroll to Initiate Uplink
                                </div>
                                <div className="w-[1px] h-32 bg-gradient-to-b from-brand-cyan to-transparent relative overflow-hidden">
                                     <motion.div animate={{ y: [0, 128] }} transition={{ duration: 1.5, repeat: Infinity }} className="w-full h-1/2 bg-white" />
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    <Section 
                      progress={scrollYProgress}
                      sub="BIOLOGICAL_BARRIER" 
                      title="CORNEA" 
                      desc="Redefining the gateway of light. Sub-micron femtosecond precision ensuring structural integrity and absolute clarity."
                      start={0.15} end={0.35}
                    />

                    <Section 
                      progress={scrollYProgress}
                      sub="ADAPTIVE_INTERFACE" 
                      title="IRIS" 
                      desc="An intelligent diaphragm for a complex world. Synchronizing iris responsiveness with neural intent, bypassing traditional cognitive limits."
                      start={0.4} end={0.6}
                    />

                    <Section 
                      progress={scrollYProgress}
                      sub="NEURAL_NETWORK" 
                      title="RETINA" 
                      desc="Direct cerebral telemetry. Mapping every photoreceptor to high-fidelity neural grids, restoring the bridge between light and consciousness."
                      start={0.7} end={0.85}
                    />

                    {/* Final CTA */}
                    <div className="h-screen w-full flex flex-col justify-center items-center px-8 text-center pointer-events-auto">
                        <motion.div 
                            initial={{ opacity: 0, y: 100 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1.5 }}
                            className="w-full max-w-4xl p-20 border border-white/5 bg-white/[0.01] backdrop-blur-3xl relative"
                        >
                            <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-brand-cyan" />
                            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-brand-cyan" />

                            <h2 className="font-display text-8xl md:text-9xl font-black italic tracking-tighter uppercase mb-10 leading-none">
                                EVOLVE_VISION
                            </h2>
                            <p className="text-white/30 mb-16 text-xs md:text-sm leading-relaxed max-w-xl mx-auto uppercase tracking-[0.5em] font-black">
                                The next evolution of perception is a single command away. Initiate uplink now.
                            </p>
                            
                            <div className="flex flex-col md:flex-row gap-8 justify-center items-center">
                                <motion.button 
                                    whileHover={{ scale: 1.05, boxShadow: "0 0 40px cyan", backgroundColor: "white", color: "black" }}
                                    className="px-16 py-8 border-2 border-brand-cyan text-brand-cyan text-[11px] font-black tracking-[1em] uppercase transition-all"
                                >
                                    BOOK_APPOINTMENT
                                </motion.button>
                                <motion.button 
                                    whileHover={{ letterSpacing: "1.5em", color: "cyan" }}
                                    className="px-16 py-8 text-white/50 text-[11px] font-black tracking-[0.8em] uppercase transition-all"
                                >
                                    EXPLORE_SIM
                                </motion.button>
                            </div>
                        </motion.div>
                    </div>

                    <footer className="h-[20vh] w-full flex items-center justify-center text-[10px] font-black text-white/10 tracking-[1.5em] uppercase">
                        NEO_VIS_SYSTEMS_CORE_V4.2.0
                    </footer>

                  </main>
               </Scroll>
            </ScrollControls>
          </Canvas>
        </div>
      </Suspense>

      <UIOverlay />

      {/* Persistent Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-16 py-12 pointer-events-none font-black text-[12px] uppercase tracking-[0.5em]">
          <div className="flex items-center gap-6 pointer-events-auto group cursor-pointer">
              <div className="w-4 h-4 bg-brand-cyan rotate-45 shadow-[0_0_20px_cyan] group-hover:scale-150 transition-all" />
              <span className="italic font-display text-2xl tracking-tighter">NEO_VIS™</span>
          </div>
          <div className="hidden lg:flex items-center gap-16 text-white/40 pointer-events-auto">
              <a href="#" className="hover:text-brand-cyan transition-colors">Lab</a>
              <a href="#" className="hover:text-brand-cyan transition-colors">Neural</a>
              <a href="#" className="hover:text-brand-cyan transition-colors">Terminal</a>
              <button className="px-8 py-3 border border-brand-cyan text-brand-cyan hover:bg-brand-cyan hover:text-black transition-all">
                  Initiate
              </button>
          </div>
      </nav>

    </div>
  );
}
