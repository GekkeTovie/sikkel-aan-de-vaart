import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { MOOD, SCENE, type SceneMood } from './palette';

interface PolderWorldProps {
  mood: SceneMood;
  day: number;
  gust: number;
  active: boolean;
  reducedMotion: boolean;
  onGust: () => void;
}

type Vec3 = [number, number, number];

function House({
  position,
  rotation = 0,
  wall,
  roof,
  scale = 1,
}: {
  position: Vec3;
  rotation?: number;
  wall: string;
  roof: string;
  scale?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <RoundedBox args={[0.5, 0.44, 0.44]} radius={0.03} smoothness={2} position={[0, 0.22, 0]}>
        <meshStandardMaterial color={wall} roughness={0.85} />
      </RoundedBox>
      <mesh position={[0, 0.62, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.42, 0.36, 4]} />
        <meshStandardMaterial color={roof} roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0.12, 0.78, -0.06]}>
        <boxGeometry args={[0.07, 0.18, 0.07]} />
        <meshStandardMaterial color={roof} roughness={0.9} />
      </mesh>
      <mesh position={[-0.11, 0.26, 0.225]}>
        <boxGeometry args={[0.11, 0.11, 0.02]} />
        <meshStandardMaterial color={SCENE.window} emissive={SCENE.window} emissiveIntensity={0.45} roughness={0.5} />
      </mesh>
      <mesh position={[0.12, 0.26, 0.225]}>
        <boxGeometry args={[0.11, 0.11, 0.02]} />
        <meshStandardMaterial color={SCENE.window} emissive={SCENE.window} emissiveIntensity={0.45} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.12, 0.225]}>
        <boxGeometry args={[0.1, 0.22, 0.025]} />
        <meshStandardMaterial color={SCENE.door} roughness={0.85} />
      </mesh>
    </group>
  );
}

function Tree({ position, scale = 1, dark = false }: { position: Vec3; scale?: number; dark?: boolean }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.035, 0.05, 0.24, 6]} />
        <meshStandardMaterial color={SCENE.trunk} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <coneGeometry args={[0.2, 0.44, 7]} />
        <meshStandardMaterial color={dark ? SCENE.treeDeep : SCENE.tree} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <coneGeometry args={[0.13, 0.28, 7]} />
        <meshStandardMaterial color={dark ? SCENE.tree : SCENE.treeDeep} roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function Cloud({ seed }: { seed: number }) {
  const puffs: Array<{ p: Vec3; r: number }> = [
    { p: [0, 0, 0], r: 0.3 },
    { p: [0.3, 0.05, 0.02], r: 0.24 },
    { p: [-0.3, 0.02, 0.02], r: 0.22 },
    { p: [0.1, 0.2, -0.02], r: 0.2 },
  ];
  return (
    <group scale={1 + (seed % 3) * 0.12}>
      {puffs.map((puff, index) => (
        <mesh key={index} position={puff.p}>
          <sphereGeometry args={[puff.r, 10, 8]} />
          <meshStandardMaterial color={SCENE.cloud} roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function Windmill({ sails }: { sails: React.RefObject<THREE.Group | null> }) {
  return (
    <group position={[-1.55, 0.24, 0.1]}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.17, 0.3, 1, 8]} />
        <meshStandardMaterial color={SCENE.mill} roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 1.06, 0]}>
        <coneGeometry args={[0.21, 0.26, 8]} />
        <meshStandardMaterial color={SCENE.roof} roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, 0.16, 0.23]}>
        <boxGeometry args={[0.12, 0.3, 0.04]} />
        <meshStandardMaterial color={SCENE.door} roughness={0.9} />
      </mesh>
      <group ref={sails} position={[0, 1.02, 0.26]}>
        <mesh>
          <sphereGeometry args={[0.07, 10, 8]} />
          <meshStandardMaterial color={SCENE.door} roughness={0.8} />
        </mesh>
        {[0, 1, 2, 3].map((index) => (
          <group key={index} rotation={[0, 0, (index * Math.PI) / 2]}>
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.045, 0.76, 0.025]} />
              <meshStandardMaterial color={SCENE.door} roughness={0.9} />
            </mesh>
            <mesh position={[0.11, 0.5, 0.012]}>
              <boxGeometry args={[0.18, 0.48, 0.02]} />
              <meshStandardMaterial color={SCENE.wall} roughness={0.95} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function Boat() {
  return (
    <group position={[0.25, 0.38, 1.35]} rotation={[0, -0.5, 0]}>
      <RoundedBox args={[0.5, 0.11, 0.2]} radius={0.05} smoothness={2} position={[0, 0.05, 0]}>
        <meshStandardMaterial color={SCENE.door} roughness={0.8} />
      </RoundedBox>
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.48, 6]} />
        <meshStandardMaterial color={SCENE.door} roughness={0.9} />
      </mesh>
      <mesh position={[0.07, 0.4, 0]} rotation={[0, 0, -0.18]}>
        <coneGeometry args={[0.16, 0.36, 3]} />
        <meshStandardMaterial color={SCENE.wall} roughness={0.95} flatShading />
      </mesh>
    </group>
  );
}

function PolderModel({
  mood,
  day,
  gust,
  reducedMotion,
}: {
  mood: SceneMood;
  day: number;
  gust: number;
  reducedMotion: boolean;
}) {
  const palette = MOOD[mood];
  const sails = useRef<THREE.Group>(null);
  const cloudRefs = useRef<Array<THREE.Group | null>>([]);
  const gustStart = useRef(-10);
  const lastGust = useRef(gust);

  useEffect(() => {
    if (gust !== lastGust.current) {
      lastGust.current = gust;
      gustStart.current = performance.now();
    }
  }, [gust]);

  const canalGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-2.55, 0.3, 0.7),
        new THREE.Vector3(-1.8, 0.3, -0.7),
        new THREE.Vector3(-0.6, 0.3, -1.65),
        new THREE.Vector3(0.8, 0.3, -1.5),
        new THREE.Vector3(1.9, 0.3, -0.6),
        new THREE.Vector3(2.05, 0.3, 0.6),
        new THREE.Vector3(1.1, 0.3, 1.55),
        new THREE.Vector3(-0.3, 0.3, 1.7),
      ],
      false,
      'catmullrom',
      0.5,
    );
    return new THREE.TubeGeometry(curve, 72, 0.23, 7, false);
  }, []);

  useEffect(() => () => canalGeometry.dispose(), [canalGeometry]);

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const gustBoost = Math.max(0, 1 - (performance.now() - gustStart.current) / 1800);
    const dayEnergy = day > 0 ? 1 : 0.65;

    if (sails.current) {
      sails.current.rotation.z -= step * (0.32 * palette.energy * dayEnergy + gustBoost * 2.6);
    }

    cloudRefs.current.forEach((cloud, index) => {
      if (!cloud) return;
      cloud.position.x += step * (0.16 + palette.energy * 0.08 + gustBoost * 0.9) * (index % 2 === 0 ? 1 : 0.8);
      if (cloud.position.x > 5.4) cloud.position.x = -5.4;
    });

    if (reducedMotion) return;

    const pointerX = state.pointer.x;
    const pointerY = state.pointer.y;
    const drift = t * 0.18;
    const targetX = pointerX * 0.75 + Math.sin(drift) * 0.16;
    const targetY = 4.25 + pointerY * 0.4 + Math.sin(drift * 0.7) * 0.07;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.045);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.045);
    state.camera.position.z = 8.8;
    state.camera.lookAt(0, 0.62, 0);
  });

  return (
    <>
      <ambientLight intensity={0.95} />
      <hemisphereLight args={['#fff6df', '#5b7a6a', 0.75]} />
      <directionalLight position={[4, 6.5, 4]} intensity={1.45} color={palette.light} />

      {/* Water around the polder slab */}
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[3.85, 3.7, 0.26, 56]} />
        <meshStandardMaterial color={palette.water} roughness={0.3} metalness={0.12} />
      </mesh>
      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[3.72, 3.5, 0.2, 56]} />
        <meshStandardMaterial color={SCENE.socle} roughness={0.9} />
      </mesh>

      {/* Polder land */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[3.15, 3.24, 0.38, 52]} />
        <meshStandardMaterial color={SCENE.land} roughness={0.95} flatShading />
      </mesh>
      <mesh position={[-1.1, 0.245, -0.9]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[1.5, 0.02, 0.5]} />
        <meshStandardMaterial color={SCENE.landDeep} roughness={1} />
      </mesh>
      <mesh position={[1.35, 0.245, -0.95]} rotation={[0, -0.35, 0]}>
        <boxGeometry args={[1.1, 0.02, 0.45]} />
        <meshStandardMaterial color={SCENE.landDeep} roughness={1} />
      </mesh>
      <mesh position={[-0.9, 0.245, 1.25]} rotation={[0, -0.25, 0]}>
        <boxGeometry args={[1.2, 0.02, 0.42]} />
        <meshStandardMaterial color={SCENE.landLine} roughness={1} />
      </mesh>

      {/* Sickle-shaped canal */}
      <mesh geometry={canalGeometry}>
        <meshStandardMaterial color={palette.water} roughness={0.22} metalness={0.18} />
      </mesh>

      {/* Windmill, lock and houses */}
      <Windmill sails={sails} />
      <group position={[2.1, 0.24, 0.35]} rotation={[0, 0.45, 0]}>
        <mesh position={[-0.24, 0.22, 0]}>
          <boxGeometry args={[0.09, 0.44, 0.09]} />
          <meshStandardMaterial color={SCENE.door} roughness={0.9} />
        </mesh>
        <mesh position={[0.24, 0.22, 0]}>
          <boxGeometry args={[0.09, 0.44, 0.09]} />
          <meshStandardMaterial color={SCENE.door} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.68, 0.07, 0.07]} />
          <meshStandardMaterial color={SCENE.roof} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.49, 0]}>
          <boxGeometry args={[0.5, 0.05, 0.06]} />
          <meshStandardMaterial color={SCENE.wall} roughness={0.9} />
        </mesh>
      </group>

      <House position={[-0.7, 0.24, -0.85]} rotation={0.35} wall={SCENE.wall} roof={SCENE.roof} />
      <House position={[0.15, 0.24, -1.05]} rotation={0.1} wall={SCENE.wallWarm} roof={SCENE.roofAlt} scale={0.92} />
      <House position={[0.95, 0.24, -0.35]} rotation={-0.45} wall={SCENE.brick} roof={SCENE.roof} />
      <House position={[1.45, 0.24, 0.65]} rotation={-0.9} wall={SCENE.wall} roof={SCENE.roofAlt} scale={0.88} />

      <Tree position={[-2.25, 0.24, -0.55]} scale={1.05} dark />
      <Tree position={[0.6, 0.24, 1.05]} scale={0.95} />
      <Tree position={[-1.35, 0.24, 1.6]} scale={0.85} dark />
      <Tree position={[2.55, 0.24, -0.55]} scale={0.9} />
      <Tree position={[-0.35, 0.24, 0.35]} scale={0.75} />

      {/* A tiny church tower near the centre */}
      <group position={[0.25, 0.24, 0.25]} rotation={[0, 0.2, 0]}>
        <RoundedBox args={[0.34, 0.36, 0.34]} radius={0.025} smoothness={2} position={[0, 0.18, 0]}>
          <meshStandardMaterial color={SCENE.wallWarm} roughness={0.9} />
        </RoundedBox>
        <mesh position={[0, 0.5, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.26, 0.32, 4]} />
          <meshStandardMaterial color={SCENE.roofAlt} roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 0.74, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.22, 6]} />
          <meshStandardMaterial color={SCENE.door} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.77, 0]}>
          <boxGeometry args={[0.11, 0.03, 0.03]} />
          <meshStandardMaterial color={SCENE.door} roughness={0.9} />
        </mesh>
      </group>

      {/* Boat and drifting clouds */}
      <Float speed={reducedMotion ? 0 : 1.1} rotationIntensity={reducedMotion ? 0 : 0.2} floatIntensity={reducedMotion ? 0 : 0.4}>
        <Boat />
      </Float>

      {[
        { position: [-2.4, 2.25, -1.9] as Vec3, seed: 0 },
        { position: [0.9, 2.6, -2.4] as Vec3, seed: 1 },
        { position: [3.1, 2.05, -1.4] as Vec3, seed: 2 },
      ].map((cloud, index) => (
        <group
          key={index}
          position={cloud.position}
          ref={(node) => {
            cloudRefs.current[index] = node;
          }}
        >
          <Cloud seed={cloud.seed} />
        </group>
      ))}

      {/* Low sun and glints on the canal */}
      <mesh position={[2.85, 2.7, -2.6]}>
        <sphereGeometry args={[0.32, 18, 14]} />
        <meshStandardMaterial color={SCENE.sun} emissive={SCENE.sun} emissiveIntensity={0.75} roughness={0.6} />
      </mesh>
      <Sparkles
        count={16}
        scale={[5.4, 0.45, 5.4]}
        position={[0, 0.45, 0]}
        size={2.3}
        speed={reducedMotion ? 0 : 0.32}
        opacity={0.55}
        color={palette.sparkle}
      />
    </>
  );
}

export default function PolderWorld({ mood, day, gust, active, reducedMotion, onGust }: PolderWorldProps) {
  return (
    <Canvas
      className="scene-canvas"
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      camera={{ position: [0, 4.25, 8.8], fov: 32 }}
      frameloop={active ? 'always' : 'demand'}
      onPointerDown={(event) => {
        event.stopPropagation();
        onGust();
      }}
      aria-hidden="true"
    >
      <PolderModel mood={mood} day={day} gust={gust} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
