import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, MeshWobbleMaterial, PerspectiveCamera, OrbitControls, Environment, ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';

const ProceduralEye = ({ color = '#22d3ee', ...props }: any) => {
  const meshRef = useRef<THREE.Group>(null);
  const irisRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating animation
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      meshRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <group ref={meshRef} {...props}>
      {/* Sclera (White of the eye) */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color="#f0f0f0" roughness={0.1} />
      </mesh>

      {/* Iris */}
      <group position={[0, 0, 0.9]}>
        <mesh ref={irisRef} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.45, 64]} />
          <meshStandardMaterial 
            color={color} 
            emissive={color} 
            emissiveIntensity={0.5} 
            roughness={0.2}
          />
        </mesh>
        
        {/* Pupil */}
        <mesh position={[0, 0, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.18, 64]} />
          <meshStandardMaterial color="#000000" />
        </mesh>

        {/* Corneal Reflection */}
        <mesh position={[0.1, 0.1, 0.02]}>
          <circleGeometry args={[0.05, 32]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.8} />
        </mesh>
      </group>

      {/* Cornea (Outer clear layer) */}
      <mesh scale={[1.02, 1.02, 1.02]}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhysicalMaterial 
          transparent 
          opacity={0.3} 
          roughness={0} 
          metalness={0.1} 
          transmission={1} 
          thickness={0.5}
        />
      </mesh>
    </group>
  );
};

const FuturisticEnvironment = () => {
  return (
    <>
      <Environment preset="city" />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
    </>
  );
};

const ModelCard = ({ title, desc, color, index }: any) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: index * 0.2 }}
      className="relative group aspect-[3/4] bg-brand-dark border border-white/5 overflow-hidden flex flex-col p-8 preserve-3d"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="absolute inset-0 z-0 transition-opacity duration-700 opacity-20 group-hover:opacity-60 pointer-events-auto">
        <Canvas shadows camera={{ position: [0, 0, 4], fov: 45 }}>
          <FuturisticEnvironment />
          <Float speed={isHovered ? 0 : 2} rotationIntensity={0.5} floatIntensity={0.5}>
            <ProceduralEye color={color} />
          </Float>
          <ContactShadows position={[0, -1.5, 0]} opacity={0.4} scale={5} blur={2} far={4} />
          <OrbitControls 
            enableZoom={true} 
            enablePan={true} 
            makeDefault={isHovered}
            autoRotate={!isHovered}
            autoRotateSpeed={1}
          />
        </Canvas>
      </div>

      <div className="relative z-10 mt-auto pointer-events-none" style={{ transform: "translateZ(30px)" }}>
        <div className="w-10 h-px bg-brand-cyan mb-4 group-hover:w-20 transition-all duration-500"></div>
        <h3 className="font-display text-2xl font-bold tracking-tighter uppercase mb-2 italic">
          {title}
        </h3>
        <p className="text-xs text-white/40 leading-relaxed font-normal group-hover:text-white/60 transition-colors">
          {desc}
        </p>
      </div>

      <div className="absolute top-8 right-8 text-[10px] font-bold text-brand-cyan/40 tracking-[0.4em] uppercase">
        Model ID: VR-{index + 100}
      </div>
    </motion.div>
  );
};

export const ModelGallery = () => {
  const models = [
    { title: "Neuro-Retina", desc: "AI-enhanced retinal mapping for high-precision diagnostic visualization.", color: "#22d3ee" },
    { title: "Bionic Iris", desc: "Synthetic iris structure designed for adaptive light filtration systems.", color: "#3b82f6" },
    { title: "Ocular Flow", desc: "Fluid dynamic analysis of vitreous humor within the chamber.", color: "#06b6d4" }
  ];

  return (
    <section className="py-40 px-12 bg-brand-dark border-t border-white/5 relative z-10 overflow-hidden perspective-1000">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-12">
          <div className="max-w-2xl">
             <motion.div
               initial={{ opacity: 0, x: -20 }}
               whileInView={{ opacity: 1, x: 0 }}
               className="text-[10px] font-bold text-brand-cyan tracking-[0.4em] uppercase mb-6"
             >
               Digital Twins & Simulation
             </motion.div>
             <h2 className="font-display text-[64px] leading-[0.9] font-light tracking-tighter mb-8 italic uppercase">
               3D Ocular <br />
               <span className="font-bold not-italic text-brand-cyan">GALLERY.</span>
             </h2>
             <p className="text-sm text-white/40 font-normal leading-relaxed tracking-wide max-w-lg">
               Interact with our high-fidelity digital patient models. These real-time simulations allow our surgeons to pre-visualize procedures with micron-level accuracy.
             </p>
          </div>
          
          <div className="flex gap-4">
             <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center cursor-pointer hover:bg-white hover:text-black transition-all">
                <span className="sr-only">Previous</span>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
             </div>
             <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center cursor-pointer hover:bg-white hover:text-black transition-all text-brand-cyan">
                <span className="sr-only">Next</span>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {models.map((model, idx) => (
            <ModelCard key={idx} {...model} index={idx} />
          ))}
        </div>
      </div>
      
      {/* Background Decorative Mesh */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-10 pointer-events-none">
         <Canvas camera={{ position: [0, 0, 5] }}>
           <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
             <torusKnotGeometry args={[10, 3, 100, 16]} />
             <meshBasicMaterial color="#22d3ee" wireframe />
           </mesh>
         </Canvas>
      </div>
    </section>
  );
};
