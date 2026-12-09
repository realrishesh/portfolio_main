"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface NeuralSceneProps {
  particleCount: number;
  intensity: number;
  nodeColor: string;
  lineColor: string;
}

function NeuralConstellation({
  particleCount,
  intensity,
  nodeColor,
  lineColor,
}: NeuralSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const scrollRatioRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(1, window.innerHeight);
      scrollRatioRef.current = Math.min(1.5, window.scrollY / maxScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { nodePositions, linePositions } = useMemo(() => {
    const count = Math.max(12, Math.min(120, particleCount));
    const positions = new Float32Array(count * 3);
    const pts: THREE.Vector3[] = [];

    // Deterministic Fibonacci-like distribution with organic jitter
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 2.4 + ((i * 73) % 100) / 85;
      const x = radius * Math.sin(phi) * Math.cos(theta) * 1.45;
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.95;
      const z = radius * Math.cos(phi) * 0.9;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      pts.push(new THREE.Vector3(x, y, z));
    }

    const segments: number[] = [];
    const maxDistance = 2.15;
    for (let i = 0; i < pts.length; i++) {
      let connections = 0;
      for (let j = i + 1; j < pts.length; j++) {
        if (connections >= 4) break;
        const dist = pts[i]!.distanceTo(pts[j]!);
        if (dist < maxDistance) {
          segments.push(
            pts[i]!.x,
            pts[i]!.y,
            pts[i]!.z,
            pts[j]!.x,
            pts[j]!.y,
            pts[j]!.z,
          );
          connections++;
        }
      }
    }

    return {
      nodePositions: positions,
      linePositions: new Float32Array(segments),
    };
  }, [particleCount]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const speed = 0.08 * intensity;
    group.rotation.y += delta * speed;
    const targetX = state.pointer.y * 0.28 * intensity + scrollRatioRef.current * 0.35;
    const targetZ = -state.pointer.x * 0.18 * intensity;

    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetX, 0.05);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetZ, 0.05);
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[nodePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color={nodeColor}
          size={0.085}
          sizeAttenuation
          transparent
          opacity={0.92}
        />
      </points>

      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[linePositions, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color={lineColor}
          transparent
          opacity={0.26}
        />
      </lineSegments>
    </group>
  );
}

export default function NeuralHeroCanvas({
  particleCount,
  intensity,
  nodeColor,
  lineColor,
  isMobile,
}: NeuralSceneProps & { isMobile: boolean }) {
  const effectiveCount = isMobile
    ? Math.max(16, Math.round(particleCount * 0.45))
    : particleCount;

  return (
    <Canvas
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0, 6.2], fov: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.6} />
      <NeuralConstellation
        particleCount={effectiveCount}
        intensity={intensity}
        nodeColor={nodeColor}
        lineColor={lineColor}
      />
    </Canvas>
  );
}
