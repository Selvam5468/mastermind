"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { motion } from "framer-motion";
import * as THREE from "three";

// 1. Spinning 3D Dumbbell
function Dumbbell3D() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const elapsed = state.clock.getElapsedTime();
      // Complex high-end slow tumbling spin
      groupRef.current.rotation.y = elapsed * 1.5;
      groupRef.current.rotation.x = elapsed * 0.8;
      groupRef.current.rotation.z = Math.sin(elapsed) * 0.5;
    }
  });

  return (
    <group ref={groupRef} scale={1.2}>
      {/* Central handle rod */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 1.8, 16]} />
        <meshPhysicalMaterial 
          color="#d1d5db" 
          metalness={0.95} 
          roughness={0.08} 
          clearcoat={1.0}
        />
      </mesh>
      
      {/* Left heavy plate 1 */}
      <mesh position={[-0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.42, 0.42, 0.16, 32]} />
        <meshPhysicalMaterial 
          color="#18181b" 
          metalness={0.9} 
          roughness={0.2} 
        />
      </mesh>
      {/* Left heavy plate 2 */}
      <mesh position={[-0.78, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.34, 0.34, 0.12, 32]} />
        <meshPhysicalMaterial 
          color="#09090b" 
          metalness={0.95} 
          roughness={0.15} 
        />
      </mesh>

      {/* Right heavy plate 1 */}
      <mesh position={[0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.42, 0.42, 0.16, 32]} />
        <meshPhysicalMaterial 
          color="#18181b" 
          metalness={0.9} 
          roughness={0.2} 
        />
      </mesh>
      {/* Right heavy plate 2 */}
      <mesh position={[0.78, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.34, 0.34, 0.12, 32]} />
        <meshPhysicalMaterial 
          color="#09090b" 
          metalness={0.95} 
          roughness={0.15} 
        />
      </mesh>
    </group>
  );
}

// 2. Neon Gym Ring rotating on a different speed matrix
function GymRing3D() {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ringRef.current) {
      const elapsed = state.clock.getElapsedTime();
      ringRef.current.rotation.z = -elapsed * 0.8;
      ringRef.current.rotation.y = Math.cos(elapsed * 0.5) * 0.2;
    }
  });

  return (
    <mesh ref={ringRef}>
      <torusGeometry args={[1.5, 0.05, 16, 64]} />
      <meshStandardMaterial 
        color="#ff003c" 
        emissive="#ff003c" 
        emissiveIntensity={4.0}
        metalness={0.9}
        roughness={0.05}
      />
    </mesh>
  );
}

// 3. Floating Sparkle Particles inside load volume
function MiniParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 200;

  const positions = React.useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 6;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 6;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    return arr;
  }, []);

  useFrame(() => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.005;
      pointsRef.current.rotation.z += 0.002;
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
        size={0.03}
        color="#ff003c"
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

interface GymLoaderProps {
  message?: string;
  subMessage?: string;
}

export default function GymLoader({ 
  message = "LOADING MU-FI ERP SECURE CONSOLE", 
  subMessage = "ESTABLISHING CRYPTOGRAPHIC GYM CHANNELS..." 
}: GymLoaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[999] bg-black flex flex-col items-center justify-center font-sans overflow-hidden select-none"
    >
      {/* Background ambient glowing gradient */}
      <div className="absolute w-[350px] h-[350px] rounded-full bg-red-600/10 blur-[80px] pointer-events-none" />

      {/* 3D Scene Wrapper */}
      <div className="w-[300px] h-[300px] relative pointer-events-none">
        <Canvas camera={{ position: [0, 0, 4], fov: 50 }}>
          <ambientLight intensity={0.3} />
          <directionalLight position={[3, 3, 3]} intensity={2.0} />
          <pointLight position={[0, 0, 0]} intensity={3} color="#ff003c" />
          
          <Dumbbell3D />
          <GymRing3D />
          <MiniParticles />
        </Canvas>
      </div>

      {/* Text Info */}
      <div className="text-center mt-6 z-10 px-4">
        <motion.h3 
          animate={{ opacity: [0.4, 1.0, 0.4] }}
          transition={{ repeat: Infinity, duration: 2.0, ease: "easeInOut" }}
          className="text-sm font-bold tracking-[0.4em] text-white uppercase block leading-tight"
        >
          {message}
        </motion.h3>
        <p className="text-[9px] text-zinc-500 tracking-[0.25em] uppercase mt-2 font-medium">
          {subMessage}
        </p>
      </div>

      {/* Loading Indicator bar */}
      <div className="w-48 h-[2px] bg-zinc-900 mt-6 relative rounded-full overflow-hidden">
        <motion.div 
          initial={{ left: "-100%" }}
          animate={{ left: "100%" }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          className="absolute h-full w-1/2 bg-red-600 shadow-[0_0_8px_#ff003c]"
        />
      </div>

    </motion.div>
  );
}
