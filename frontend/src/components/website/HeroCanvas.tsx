"use client";

import React, { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

// 1. Camera Controller for mouse movement parallax
function CameraController() {
  const { camera } = useThree();
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useFrame(() => {
    // Smooth lerp camera towards mouse direction
    const targetX = mouse.current.x * 0.8;
    const targetY = mouse.current.y * 0.6;
    const targetZ = 5.5;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.04);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.04);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

// 2. Neon Red & Pink particles
function Particles({ count = 800 }) {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, speeds] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const r = 2.0 + Math.random() * 8.0;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      speeds[i * 3] = (Math.random() - 0.5) * 0.008;
      speeds[i * 3 + 1] = (Math.random() - 0.5) * 0.008;
      speeds[i * 3 + 2] = (Math.random() - 0.5) * 0.008;
    }

    return [positions, speeds];
  }, [count]);

  useFrame(() => {
    if (pointsRef.current) {
      const geo = pointsRef.current.geometry;
      const posAttr = geo.attributes.position as THREE.BufferAttribute;

      for (let i = 0; i < count; i++) {
        posAttr.array[i * 3] += speeds[i * 3];
        posAttr.array[i * 3 + 1] += speeds[i * 3 + 1];
        posAttr.array[i * 3 + 2] += speeds[i * 3 + 2];

        // Reset particles that drift too far
        const distSq =
          posAttr.array[i * 3] ** 2 +
          posAttr.array[i * 3 + 1] ** 2 +
          posAttr.array[i * 3 + 2] ** 2;

        if (distSq > 144) { // 12^2
          posAttr.array[i * 3] = (Math.random() - 0.5) * 6;
          posAttr.array[i * 3 + 1] = (Math.random() - 0.5) * 6;
          posAttr.array[i * 3 + 2] = (Math.random() - 0.5) * 6;
        }
      }
      posAttr.needsUpdate = true;
      pointsRef.current.rotation.y += 0.0004;
      pointsRef.current.rotation.x += 0.0002;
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
        color="#ffb3b1" /* Primary Pink/Rose color */
        transparent
        opacity={0.65}
        blending={THREE.AdditiveBlending}
        sizeAttenuation={true}
        depthWrite={false}
      />
    </points>
  );
}

// 3. Neon Red Ring
function GlowingRing() {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ringRef.current) {
      const elapsed = state.clock.getElapsedTime();
      ringRef.current.position.y = Math.sin(elapsed * 1.2) * 0.08;
      ringRef.current.rotation.z = elapsed * 0.1;
      ringRef.current.rotation.x = Math.sin(elapsed * 0.4) * 0.05;
    }
  });

  return (
    <mesh ref={ringRef}>
      <torusGeometry args={[2.0, 0.04, 16, 100]} />
      <meshStandardMaterial
        color="#bb152c" /* Inverse primary red color */
        emissive="#bb152c"
        emissiveIntensity={2.5}
        metalness={0.9}
        roughness={0.1}
      />
    </mesh>
  );
}

// 4. Logo Plate
function MetallicLogo() {
  const groupRef = useRef<THREE.Group>(null);
  
  // Use public logo
  const logoTexture = useTexture("/Logo.png");

  useFrame((state) => {
    if (groupRef.current) {
      const elapsed = state.clock.getElapsedTime();
      groupRef.current.position.y = Math.sin(elapsed * 1.2) * 0.08;
      groupRef.current.rotation.y = elapsed * 0.25;
      groupRef.current.rotation.x = Math.sin(elapsed * 0.6) * 0.03;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Metallic Plate */}
      <mesh position={[0, 0, -0.03]}>
        <cylinderGeometry args={[1.1, 1.1, 0.04, 64]} />
        <meshPhysicalMaterial
          color="#0f0f12"
          metalness={0.9}
          roughness={0.2}
          clearcoat={1.0}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* Frame Ring */}
      <mesh position={[0, 0, 0.005]}>
        <torusGeometry args={[1.08, 0.025, 16, 64]} />
        <meshPhysicalMaterial
          color="#ffb3b1"
          metalness={1.0}
          roughness={0.1}
          clearcoat={1.0}
        />
      </mesh>

      {/* Glossy Front Plate with Logo texture */}
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[1.8, 1.8]} />
        <meshPhysicalMaterial
          map={logoTexture}
          transparent={true}
          opacity={0.95}
          metalness={0.7}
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
export default function HeroCanvas() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="absolute inset-0 bg-[#0A0A0C] flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-t-[#ffb3b1] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 w-full h-full z-0 bg-[#0A0A0C] overflow-hidden select-none pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 1.5], fov: 60 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <ambientLight intensity={0.3} />
        
        {/* Lights */}
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <directionalLight position={[-5, 3, -5]} intensity={0.5} />
        <pointLight position={[0, 0, 0.5]} intensity={3} distance={6} color="#ffb3b1" />
        <pointLight position={[0, 1.5, 0.5]} intensity={1.5} distance={4} color="#bb152c" />

        {/* 3D Elements */}
        <Particles count={900} />
        <GlowingRing />
        <MetallicLogo />

        {/* Camera movement controller */}
        <CameraController />
      </Canvas>
    </div>
  );
}
