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
        size={0.045}
        color="#eab308"
        transparent
        opacity={0.8}
        blending={THREE.NormalBlending}
        sizeAttenuation={true}
        depthWrite={false}
      />
    </points>
  );
}

// 3. Custom 3D Gym Dumbbell
function GymDumbbell() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const elapsed = state.clock.getElapsedTime();
      
      // Majestic, slow, multi-axis rotation
      groupRef.current.rotation.y = elapsed * 0.4;
      groupRef.current.rotation.z = Math.sin(elapsed * 0.2) * 0.3 + 0.5; // Slight angle
      groupRef.current.rotation.x = elapsed * 0.2;
      
      // Gentle floating motion
      groupRef.current.position.y = Math.sin(elapsed * 1.5) * 0.2;
    }
  });

  // Reusable Materials
  const ironMaterial = (
    <meshPhysicalMaterial
      color="#18181b"
      metalness={0.7}
      roughness={0.6}
      clearcoat={0.1}
    />
  );

  const goldMaterial = (
    <meshPhysicalMaterial
      color="#eab308"
      metalness={1.0}
      roughness={0.15}
      clearcoat={1.0}
      emissive="#eab308"
      emissiveIntensity={0.1}
    />
  );

  return (
    <group ref={groupRef} scale={0.7}>
      {/* Central Bar / Handle (Vertical) */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 4.0, 32]} />
        {goldMaterial}
      </mesh>

      {/* Grip Texture (Subtle middle segment) */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 1.2, 32]} />
        <meshPhysicalMaterial color="#000000" metalness={0.5} roughness={0.9} />
      </mesh>

      {/* --- TOP WEIGHTS --- */}
      {/* Inner Collar */}
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 32]} />
        {goldMaterial}
      </mesh>
      
      {/* Massive Inner Plate */}
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[1.5, 1.5, 0.3, 64]} />
        {ironMaterial}
      </mesh>

      {/* Medium Plate */}
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 0.3, 64]} />
        {ironMaterial}
      </mesh>

      {/* Small Outer Plate */}
      <mesh position={[0, 1.95, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 0.2, 32]} />
        {ironMaterial}
      </mesh>

      {/* Outer Lock / Cap */}
      <mesh position={[0, 2.15, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.1, 16]} />
        {goldMaterial}
      </mesh>

      {/* --- BOTTOM WEIGHTS --- */}
      {/* Inner Collar */}
      <mesh position={[0, -1.0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 32]} />
        {goldMaterial}
      </mesh>
      
      {/* Massive Inner Plate */}
      <mesh position={[0, -1.2, 0]}>
        <cylinderGeometry args={[1.5, 1.5, 0.3, 64]} />
        {ironMaterial}
      </mesh>

      {/* Medium Plate */}
      <mesh position={[0, -1.6, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 0.3, 64]} />
        {ironMaterial}
      </mesh>

      {/* Small Outer Plate */}
      <mesh position={[0, -1.95, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 0.2, 32]} />
        {ironMaterial}
      </mesh>

      {/* Outer Lock / Cap */}
      <mesh position={[0, -2.15, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.1, 16]} />
        {goldMaterial}
      </mesh>
    </group>
  );
}

// 4. Main Canvas Scene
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
      <div className="absolute inset-0 bg-transparent flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-t-[#38bdf8] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 w-full h-full z-0 bg-transparent overflow-hidden select-none pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 1.8], fov: 60 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        {/* We want the Canvas to be fully transparent so the main page's #1f2229 Topographical background shows through! */}

        {/* Ambient atmosphere light */}
        <ambientLight intensity={2.0} color="#ffffff" />

        {/* Strong white directional light to catch shiny silver edges */}
        <directionalLight position={[5, 5, 5]} intensity={3.0} color="#ffffff" castShadow />
        <directionalLight position={[-5, 3, -5]} intensity={1.5} color="#ffffff" />

        {/* Cyan glowing point lights to match the MASTER MIND theme */}
        <pointLight position={[2, 2, 2]} intensity={2.5} distance={10} color="#38bdf8" />
        <pointLight position={[-2, -2, 1]} intensity={1.5} distance={8} color="#38bdf8" />
        
        {/* Soft overhead light */}
        <spotLight
          position={[0, 8, 2]}
          angle={0.4}
          penumbra={0.8}
          intensity={3.5}
          color="#ffffff"
        />

        {/* Scene Elements */}
        <Particles count={1400} />
        <GymDumbbell />

        {/* Camera Management */}
        <CameraController isIntroFinished={isIntroFinished} onIntroComplete={onIntroComplete} />
      </Canvas>
    </div>
  );
}
