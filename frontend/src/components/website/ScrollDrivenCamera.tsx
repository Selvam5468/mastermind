"use client";

import React, { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useSpring, animated } from "@react-spring/three";

interface Waypoint {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
}

interface ScrollDrivenCameraProps {
  /**
   * Scroll progress from 0 to 1
   */
  scrollProgress: number;
  /**
   * Array of waypoints the camera should follow
   */
  waypoints: Waypoint[];
  /**
   * Fallback for a static camera if scrolling is disabled or on mobile
   */
  isStatic?: boolean;
}

export default function ScrollDrivenCamera({
  scrollProgress,
  waypoints,
  isStatic = false,
}: ScrollDrivenCameraProps) {
  const { camera } = useThree();

  // Create smooth CatmullRom curves for position and lookAt based on waypoints
  const { positionCurve, lookAtCurve } = useMemo(() => {
    if (waypoints.length < 2) {
      throw new Error("ScrollDrivenCamera requires at least 2 waypoints.");
    }

    const positions = waypoints.map((wp) => wp.position);
    const lookAts = waypoints.map((wp) => wp.lookAt);

    return {
      positionCurve: new THREE.CatmullRomCurve3(positions, false, "centripetal"),
      lookAtCurve: new THREE.CatmullRomCurve3(lookAts, false, "centripetal"),
    };
  }, [waypoints]);

  // Use React Spring to smoothly interpolate the progress value.
  // This prevents jittering if the scroll event is slightly rigid.
  const { smoothProgress } = useSpring({
    smoothProgress: isStatic ? 0 : scrollProgress,
    config: { mass: 1, tension: 170, friction: 26 },
  });

  useFrame(() => {
    // If it's static, just snap to the first waypoint
    if (isStatic) {
      camera.position.copy(waypoints[0].position);
      camera.lookAt(waypoints[0].lookAt);
      return;
    }

    // Clamp progress between 0 and 1
    const clampedProgress = Math.max(0, Math.min(1, smoothProgress.get()));

    // Get the interpolated point along the curve based on the current progress
    const currentPos = positionCurve.getPoint(clampedProgress);
    const currentLookAt = lookAtCurve.getPoint(clampedProgress);

    // Update the camera
    camera.position.copy(currentPos);
    camera.lookAt(currentLookAt);
    camera.updateMatrixWorld();
  });

  // Animated component wrapper is not strictly necessary since we update the camera imperatively via useFrame,
  // but react-spring allows us to extract the value smoothly inside the loop.
  return null;
}
