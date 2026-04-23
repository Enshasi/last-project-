import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useScroll, MeshTransmissionMaterial, Float, Sparkles, PerspectiveCamera, Environment, Text } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

// --- ADVANCED SHADERS ---
const IrisMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color("#22d3ee") },
    uDilation: { value: 1.0 },
    uIrisExplode: { value: 0 }
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    uniform float uIrisExplode;
    
    void main() {
      vUv = uv;
      vPosition = position;
      vec3 pos = position;
      
      // Explode effect logic: push everything outwards from center
      float distToCenter = length(vPosition.xy);
      pos.x += normalize(vPosition.x) * uIrisExplode * 2.0;
      pos.y += normalize(vPosition.y) * uIrisExplode * 2.0;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColor;
    uniform float uDilation;
    uniform float uIrisExplode;
    varying vec2 vUv;
    varying vec3 vPosition;

    void main() {
      float dist = distance(vUv, vec2(0.5));
      
      // Pupil area
      float pupilSize = 0.12 * uDilation;
      if (dist < pupilSize) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
      }

      // Iris fibers
      float angle = atan(vPosition.y, vPosition.x);
      float f = sin(angle * 40.0 + uTime * 0.2) * 0.05 + sin(angle * 100.0 - uTime * 0.1) * 0.02;
      float intensity = smoothstep(pupilSize, 0.5, dist + f);
      
      float ring = 1.0 - smoothstep(0.48, 0.5, dist);
      vec3 finalColor = mix(vec3(0.01), uColor, intensity * ring);
      
      // Holographic scanlines
      float scanline = sin(vUv.y * 500.0 + uTime * 5.0) * 0.03;
      finalColor += scanline * uColor;
      
      gl_FragColor = vec4(finalColor, mix(1.0, 0.2, uIrisExplode));
    }
  `
};

export const InteractiveEyeScene = () => {
  const scroll = useScroll();
  const { mouse, gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  
  const scleraRef = useRef<THREE.Mesh>(null);
  const corneaRef = useRef<THREE.Mesh>(null);
  const irisGroupRef = useRef<THREE.Group>(null);
  const lensRef = useRef<THREE.Mesh>(null);
  const retinaRef = useRef<THREE.Group>(null);
  const opticNerveRef = useRef<THREE.Group>(null);
  const uiElementsRef = useRef<THREE.Group>(null);
  const irisMatRef = useRef<any>(null);

  const animState = useMemo(() => ({
    assembly: 0,
    irisExplode: 0,
    cameraZ: 5,
    cameraY: 0,
    pupilDilation: 1,
    retinaFocus: 0,
    uiOpacity: 0,
    blink: 1,
    saccadeIntensity: 0.02
  }), []);

  useFrame((state) => {
    if (!scroll || !scroll.el) return;
    const t = state.clock.getElapsedTime();
    const offset = scroll.offset || 0;

    // --- SCROLL ORCHESTRATION ---
    animState.assembly = THREE.MathUtils.smoothstep(offset, 0, 0.2);
    animState.irisExplode = THREE.MathUtils.smoothstep(offset, 0.4, 0.65);
    animState.uiOpacity = THREE.MathUtils.smoothstep(offset, 0.55, 0.7);
    animState.retinaFocus = THREE.MathUtils.smoothstep(offset, 0.7, 0.9);

    if (offset < 0.4) {
      animState.cameraZ = 5 - offset * 5;
      animState.cameraY = 0;
    } else if (offset < 0.8) {
      animState.cameraZ = 3 - (offset - 0.4) * 8;
      animState.cameraY = (offset - 0.4) * 0.5;
    } else {
      animState.cameraZ = -1.5;
      animState.cameraY = 0;
    }

    if (groupRef.current) {
      // Saccades
      const sX = Math.sin(t * 8) * animState.saccadeIntensity * (Math.random() > 0.95 ? 3 : 1);
      const sY = Math.cos(t * 9) * animState.saccadeIntensity;
      const targetRY = mouse.x * 0.3 + sX;
      const targetRX = -mouse.y * 0.3 + sY;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRY, 0.1);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRX, 0.1);
      
      // Blink
      if (Math.random() > 0.997) animState.blink = 0;
      animState.blink = THREE.MathUtils.lerp(animState.blink, 1, 0.15);
      groupRef.current.scale.y = animState.blink;
    }

    if (irisMatRef.current) {
        irisMatRef.current.uniforms.uTime.value = t;
        irisMatRef.current.uniforms.uIrisExplode.value = animState.irisExplode;
        const mDist = Math.sqrt(mouse.x * mouse.x + mouse.y * mouse.y);
        irisMatRef.current.uniforms.uDilation.value = 0.8 + mDist * 1.5;
    }

    if (scleraRef.current) {
      scleraRef.current.position.z = THREE.MathUtils.lerp(-3, 0, animState.assembly);
    }
    if (corneaRef.current) {
      corneaRef.current.position.z = 0.52 + (1 - animState.assembly) * 2;
      corneaRef.current.scale.setScalar(1 + animState.irisExplode * 3);
      corneaRef.current.visible = animState.retinaFocus < 0.6;
    }
    if (lensRef.current) {
      lensRef.current.position.z = 0.2 + (1 - animState.assembly) * 3;
      lensRef.current.scale.setScalar(1 + animState.irisExplode * 4);
      lensRef.current.visible = animState.retinaFocus < 0.75;
    }
    if (irisGroupRef.current) {
        irisGroupRef.current.position.z = 0.4 + (1 - animState.assembly) * 4;
        irisGroupRef.current.rotation.z += 0.001 + animState.irisExplode * 0.04;
        irisGroupRef.current.visible = animState.retinaFocus < 0.85;
    }
    
    if (uiElementsRef.current) {
        uiElementsRef.current.visible = animState.irisExplode > 0.1;
        uiElementsRef.current.children.forEach((child, i) => {
            const angle = (i / 3) * Math.PI * 2 + t * 0.15;
            const radius = 2.5 + animState.irisExplode * 1.5;
            child.position.x = Math.cos(angle) * radius;
            child.position.y = Math.sin(angle) * radius;
            child.scale.setScalar(animState.uiOpacity);
            child.lookAt(0, 0, animState.cameraZ);
        });
    }

    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, animState.cameraZ, 0.1);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, animState.cameraY, 0.1);
    state.camera.lookAt(0, 0, 0);

    if (retinaRef.current) {
        retinaRef.current.position.z = -0.8 + animState.retinaFocus * 3;
        retinaRef.current.scale.setScalar(1 + animState.retinaFocus * 4);
    }
  });

  return (
    <group ref={groupRef} scale={[0.1, 0.1, 0.1]}>
      <Environment preset="city" />
      <directionalLight position={[5, 5, 5]} intensity={2} color="#22d3ee" />
      <pointLight position={[-5, -5, 2]} intensity={1} color="#ffffff" />
      
      <Sparkles count={1000} scale={20} size={1.5} speed={0.8} color="#22d3ee" opacity={0.3} />

      <mesh ref={scleraRef}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color="#ffffff" roughness={0.02} metalness={0.1} />
      </mesh>

      <mesh ref={corneaRef} position={[0, 0, 0.52]}>
        <sphereGeometry args={[0.55, 64, 64, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <MeshTransmissionMaterial 
          thickness={1.5} 
          ior={1.37} 
          chromaticAberration={0.06} 
          distortionScale={0.4} 
          temporalDistortion={0.1}
          samples={8}
          transparent
        />
      </mesh>

      <group ref={irisGroupRef} position={[0, 0, 0.4]}>
        {[...Array(8)].map((_, i) => (
           <mesh key={i} rotation={[0, 0, (i / 8) * Math.PI * 2]}>
              <ringGeometry args={[0.1, 0.48, 64, 1, 0, (Math.PI * 2) / 8 - 0.04]} />
              <shaderMaterial 
                ref={i === 0 ? irisMatRef : null}
                args={[IrisMaterial]} 
                transparent 
                side={THREE.DoubleSide}
              />
           </mesh>
        ))}
      </group>

      <mesh ref={lensRef} position={[0, 0, 0.2]} scale={[0.4, 0.4, 0.2]}>
        <sphereGeometry args={[1, 32, 32]} />
        <MeshTransmissionMaterial thickness={4} ior={1.4} color="#f8fafc" />
      </mesh>

      <group ref={uiElementsRef}>
        {['BIOMETRY', 'NEURAL_SCAN', 'OPTIC_LINK'].map((text, i) => (
            <group key={i}>
                <mesh position={[0, 0, -0.1]}>
                    <planeGeometry args={[2.5, 1]} />
                    <meshBasicMaterial color="#22d3ee" transparent opacity={0.05} />
                </mesh>
                <mesh>
                    <boxGeometry args={[2.5, 1, 0.05]} />
                    <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.1} />
                </mesh>
                <Text
                    position={[0, 0, 0.1]}
                    fontSize={0.25}
                    color="#22d3ee"
                    textAlign="center"
                    anchorX="center"
                    anchorY="middle"
                >
                    {text}
                </Text>
            </group>
        ))}
      </group>

      <group ref={retinaRef} position={[0, 0, -0.8]}>
        <mesh rotation={[0, Math.PI, 0]}>
            <sphereGeometry args={[0.92, 128, 128, 0, Math.PI * 2, 0, Math.PI / 2.2]} />
            <meshStandardMaterial color="#020617" emissive="#22d3ee" emissiveIntensity={0.3} />
        </mesh>
        <Sparkles count={3000} scale={2} size={2} speed={3} color="#22d3ee" />
      </group>
    </group>
  );
};
