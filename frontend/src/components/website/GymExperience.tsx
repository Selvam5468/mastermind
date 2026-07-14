"use client";

import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Float, Box, Cylinder, Sphere, Torus } from "@react-three/drei";
import * as THREE from "three";

// ----------------------------------------------------------------------
// Placeholder Geometries (Instead of actual GLTF for instant loading)
// In a real app, replace these with:
// const { nodes, materials } = useGLTF("/models/weights.glb")
// ----------------------------------------------------------------------

function EntranceZone() {
  return (
    <group position={[0, 0, 0]}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        <Box args={[4, 1, 1]} position={[0, 0.5, -2]}>
          <meshStandardMaterial color="#222222" />
        </Box>
        <Box args={[2, 0.5, 0.1]} position={[0, 2, -2]}>
          <meshStandardMaterial color="#FFD400" emissive="#FFD400" emissiveIntensity={0.5} />
        </Box>
      </Float>
    </group>
  );
}

function WeightsZone() {
  return (
    <group position={[20, 0, 0]}>
      <Float speed={2.5} rotationIntensity={0.5} floatIntensity={1}>
        <Cylinder args={[0.05, 0.05, 3]} position={[0, 1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <meshStandardMaterial color="#888888" metalness={0.8} roughness={0.2} />
        </Cylinder>
        <Cylinder args={[0.4, 0.4, 0.2]} position={[-1.2, 1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <meshStandardMaterial color="#111111" />
        </Cylinder>
        <Cylinder args={[0.4, 0.4, 0.2]} position={[1.2, 1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <meshStandardMaterial color="#111111" />
        </Cylinder>
      </Float>
    </group>
  );
}

function CardioZone() {
  return (
    <group position={[40, 0, 0]}>
      <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.5}>
        <Box args={[1, 1.5, 2]} position={[0, 0.75, 0]}>
          <meshStandardMaterial color="#333333" />
        </Box>
        <Box args={[0.8, 0.1, 1.5]} position={[0, 1.5, 0.5]} rotation={[0.2, 0, 0]}>
          <meshStandardMaterial color="#111111" />
        </Box>
      </Float>
    </group>
  );
}

function RecoveryZone() {
  return (
    <group position={[60, 0, 0]}>
      <Float speed={1} rotationIntensity={0.3} floatIntensity={0.8}>
        <Box args={[2, 0.05, 1]} position={[0, 0.025, 0]}>
          <meshStandardMaterial color="#444444" />
        </Box>
        <Cylinder args={[0.15, 0.15, 0.6]} position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <meshStandardMaterial color="#FFD400" />
        </Cylinder>
      </Float>
    </group>
  );
}

function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.4} color="#ffffff" />
      <directionalLight position={[10, 20, 10]} intensity={1.5} color="#FFD400" castShadow />
      <spotLight position={[0, 15, 0]} intensity={2} angle={0.3} penumbra={1} color="#ffffff" />
    </>
  );
}

export default function GymExperience() {
  return (
    <div className="w-full h-screen absolute inset-0 z-0 bg-transparent">
      <Canvas
        camera={{ position: [0, 2, 5], fov: 45 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <Suspense fallback={null}>
          <SceneLights />
          
          {/* Zone 1: Entrance */}
          <EntranceZone />
          
          {/* Zone 2: Weights */}
          <WeightsZone />
          
          {/* Zone 3: Cardio */}
          <CardioZone />
          
          {/* Zone 4: Recovery */}
          <RecoveryZone />
        </Suspense>
      </Canvas>
    </div>
  );
}

// Example of how you would preload actual GLTF models:
// useGLTF.preload("/models/entrance.glb");
// useGLTF.preload("/models/weights.glb");
// useGLTF.preload("/models/cardio.glb");
// useGLTF.preload("/models/recovery.glb");
