"use client";

import React, { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

// 1. Camera Controller for Intro Zoom and Cursor Parallax
function CameraController({ isIntroFinished, onIntroComplete }: { isIntroFinished: boolean; onIntroComplete: () => void }) {
  const { camera } = useThree();
  const mouse = useRef({ x: 0, y: 0 });
  const introTimer = useRef(0);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      // Normalize mouse positions between -1 and 1
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();

    if (elapsed < 4.5) {
      // Phase 1: Cinematic Intro Zoom out
      // Starts close at Z=2, smoothly transitions to Z=6.5
      const targetZ = THREE.MathUtils.lerp(1.8, 6.0, Math.min(elapsed / 4.0, 1.0));
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.05);
      
      // Dramatic slow spin during entry
      camera.position.x = Math.sin(elapsed * 0.3) * 0.4;
      camera.position.y = Math.cos(elapsed * 0.3) * 0.2;
      camera.lookAt(0, 0, 0);
    } else {
      // Notify parent once intro completes
      if (!isIntroFinished) {
        onIntroComplete();
      }

      // Phase 2: Steady drift + subtle cursor parallax
      const targetX = mouse.current.x * 0.7;
      const targetY = mouse.current.y * 0.5;
      const targetZ = 6.0;

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.03);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.03);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.03);
      camera.lookAt(0, 0, 0);
    }
  });

  return null;
}

// 2. Slow Drifting Particle System
function Particles({ count = 1200 }) {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, speeds] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // Distribute particles in a large sphere / volume
      const r = 4.0 + Math.random() * 12.0;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      // Random speed vectors for gentle floating
      speeds[i * 3] = (Math.random() - 0.5) * 0.015;
      speeds[i * 3 + 1] = (Math.random() - 0.5) * 0.015;
      speeds[i * 3 + 2] = (Math.random() - 0.5) * 0.015;
    }

    return [positions, speeds];
  }, [count]);

  useFrame(() => {
    if (pointsRef.current) {
      const geo = pointsRef.current.geometry;
      const posAttr = geo.attributes.position as THREE.BufferAttribute;

      for (let i = 0; i < count; i++) {
        // Apply slow drift
        posAttr.array[i * 3] += speeds[i * 3];
        posAttr.array[i * 3 + 1] += speeds[i * 3 + 1];
        posAttr.array[i * 3 + 2] += speeds[i * 3 + 2];

        // Wrap around boundaries
        const distSq =
          posAttr.array[i * 3] ** 2 +
          posAttr.array[i * 3 + 1] ** 2 +
          posAttr.array[i * 3 + 2] ** 2;

        if (distSq > 225) { // 15^2
          posAttr.array[i * 3] = (Math.random() - 0.5) * 8;
          posAttr.array[i * 3 + 1] = (Math.random() - 0.5) * 8;
          posAttr.array[i * 3 + 2] = (Math.random() - 0.5) * 8;
        }
      }
      posAttr.needsUpdate = true;
      pointsRef.current.rotation.y += 0.0008;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color="#ff3b5c"
        transparent
        opacity={0.7}
        blending={THREE.AdditiveBlending}
        sizeAttenuation={true}
        depthWrite={false}
      />
    </points>
  );
}

// 3. Neon Red Torus Glowing Ring
function GlowingRing() {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ringRef.current) {
      const elapsed = state.clock.getElapsedTime();
      // Gentle floating animation
      ringRef.current.position.y = Math.sin(elapsed * 1.5) * 0.12;
      // Gentle wobbling rotation
      ringRef.current.rotation.z = elapsed * 0.08;
      ringRef.current.rotation.x = Math.sin(elapsed * 0.5) * 0.1;
    }
  });

  return (
    <mesh ref={ringRef}>
      {/* Parameters: radius, tube, radialSegments, tubularSegments */}
      <torusGeometry args={[2.5, 0.06, 16, 120]} />
      <meshStandardMaterial
        color="#ff003c"
        emissive="#ff003c"
        emissiveIntensity={3.5}
        metalness={0.9}
        roughness={0.05}
      />
    </mesh>
  );
}

// 4. Metallic 3D Logo Plate inside the Ring
function MetallicLogo() {
  const groupRef = useRef<THREE.Group>(null);
  
  // Load Logo texture from the public directory
  const logoTexture = useTexture("/Logo.png");

  useFrame((state) => {
    if (groupRef.current) {
      const elapsed = state.clock.getElapsedTime();
      // Gentle floating synced with ring
      groupRef.current.position.y = Math.sin(elapsed * 1.5) * 0.12;
      
      // Rotate logo continuously on Y axis to catch metallic light reflections
      groupRef.current.rotation.y = elapsed * 0.35;
      
      // Slight nodding
      groupRef.current.rotation.x = Math.sin(elapsed * 0.8) * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      {/* A. Metallic Back-Plate (luxurious dark brushed steel) */}
      <mesh position={[0, 0, -0.05]}>
        <cylinderGeometry args={[1.5, 1.5, 0.06, 64]} />
        <meshPhysicalMaterial
          color="#18181b"
          metalness={0.95}
          roughness={0.18}
          clearcoat={1.0}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* B. Shiny Chrome Border Frame */}
      <mesh position={[0, 0, 0.01]}>
        <torusGeometry args={[1.48, 0.04, 16, 64]} />
        <meshPhysicalMaterial
          color="#e2e8f0"
          metalness={1.0}
          roughness={0.05}
          clearcoat={1.0}
        />
      </mesh>

      {/* C. Translucent/Glossy Front Logo Layer */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[2.5, 2.5]} />
        <meshPhysicalMaterial
          map={logoTexture}
          transparent={true}
          opacity={0.95}
          metalness={0.8}
          roughness={0.1}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

// 5. Main Canvas Scene
export default function ThreeCanvas({
  isIntroFinished,
  onIntroComplete,
}: {
  isIntroFinished: boolean;
  onIntroComplete: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="absolute inset-0 bg-black flex items-center justify-center">
        {/* Futuristic premium red spinner */}
        <div className="w-16 h-16 border-4 border-t-red-600 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 w-full h-full z-0 bg-black overflow-hidden select-none pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 1.8], fov: 60 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        {/* Black background */}
        <color attach="background" args={["#000000"]} />

        {/* Ambient atmosphere light */}
        <ambientLight intensity={0.25} />

        {/* Strong white directional light to catch shiny silver edges */}
        <directionalLight position={[5, 5, 5]} intensity={1.8} castShadow />
        <directionalLight position={[-5, 3, -5]} intensity={0.8} />

        {/* Neon Red glowing point lights at center of scene */}
        <pointLight position={[0, 0, 0.2]} intensity={4.5} distance={8} color="#ff003c" />
        <pointLight position={[0, 2, 1]} intensity={2.0} distance={5} color="#ff003c" />
        
        {/* Soft overhead light */}
        <spotLight
          position={[0, 8, 2]}
          angle={0.4}
          penumbra={0.8}
          intensity={2.5}
          color="#ffffff"
        />

        {/* Scene Elements */}
        <Particles count={1400} />
        <GlowingRing />
        <MetallicLogo />

        {/* Camera Management */}
        <CameraController isIntroFinished={isIntroFinished} onIntroComplete={onIntroComplete} />
      </Canvas>
    </div>
  );
}
