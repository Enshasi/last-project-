import React from 'react';
import { EffectComposer, Bloom, ChromaticAberration, Vignette, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

import { useThree } from '@react-three/fiber';

export const CinematicPostProcessing = () => {
  const { gl, size, scene, camera } = useThree();
  
  // Stricter check for all required rendering context elements
  if (!gl || !gl.getContext() || !scene || !camera || size.width <= 0 || size.height <= 0) return null;

  return (
    <EffectComposer multisampling={0}>
      <Bloom 
        intensity={2.0} 
        luminanceThreshold={0.15} 
        luminanceSmoothing={0.9} 
        mipmapBlur 
      />
      <ChromaticAberration 
        blendFunction={BlendFunction.NORMAL} 
        offset={[0.002, 0.002]} 
      />
      <Noise
        opacity={0.05}
        blendFunction={BlendFunction.SOFT_LIGHT}
      />
      <Vignette 
        eskil={false} 
        offset={0.1} 
        darkness={0.5} 
      />
    </EffectComposer>
  );
};
