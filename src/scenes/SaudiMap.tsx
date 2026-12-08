import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Line, OrbitControls, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { regions } from '../data/regions';
import { mapBounds, regionCentroids, regionShapes } from './mapGeometry';

const DEPTH = 0.24;
const tones: Record<string, string> = {
  riyadh: '#D8C29A', qassim: '#E6D6B6', hail: '#D1B78C', jouf: '#E3D1AE', northern: '#D8C49F',
  tabuk: '#E1CCA6', madinah: '#D4BC93', makkah: '#E7D8BA', baha: '#CDB388', asir: '#DCC7A2',
  jazan: '#E5D3B2', najran: '#D3BA90', eastern: '#E0CEAC',
};
const names = Object.fromEntries(regions.map((r) => [r.id, r.name]));
const accents = Object.fromEntries(regions.map((r) => [r.id, r.accent]));

interface MapProps {
  hovered: string | null;
  selected: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onEnter: (id: string) => void;
  started: boolean;
  reducedMotion: boolean;
}

function RegionMesh({ id, active, selected, ...p }: { id: string; active: boolean; selected: boolean } & Pick<MapProps, 'onHover' | 'onSelect' | 'onEnter'>) {
  const mesh = useRef<THREE.Mesh>(null!);
  const mat = useRef<THREE.MeshStandardMaterial>(null!);
  const geometry = useMemo(() => {
    const shapes = regionShapes[id].map((ring) => new THREE.Shape(ring.map(([x, y]) => new THREE.Vector2(x, y))));
    const g = new THREE.ExtrudeGeometry(shapes, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.012, bevelSegments: 1, curveSegments: 1 });
    g.computeVertexNormals();
    return g;
  }, [id]);
  const outline = useMemo(
    () => regionShapes[id].map((ring) => [...ring, ring[0]].map(([x, y]) => new THREE.Vector3(x, y, DEPTH + 0.025))),
    [id],
  );
  const base = useMemo(() => new THREE.Color(tones[id]), [id]);
  const hi = useMemo(() => new THREE.Color(accents[id]).lerp(new THREE.Color('#F6F1E6'), 0.25), [id]);
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((_, dt) => {
    const lift = selected ? 0.32 : active ? 0.16 : 0;
    const k = 1 - Math.pow(0.0015, dt);
    groupRef.current.position.z += (lift - groupRef.current.position.z) * k;
    mat.current.color.lerp(selected || active ? hi : base, k);
  });

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group ref={groupRef}>
      <mesh
        ref={mesh}
        geometry={geometry}
        castShadow
        receiveShadow
        onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); p.onHover(id); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { p.onHover(null); document.body.style.cursor = ''; }}
        onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (selected) p.onEnter(id); else p.onSelect(id); }}
        onDoubleClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); p.onEnter(id); }}
      >
        <meshStandardMaterial ref={mat} color={tones[id]} roughness={0.85} metalness={0.02} />
      </mesh>
      {outline.map((pts, i) => (
        <Line key={i} points={pts} color={selected || active ? '#F6F1E6' : '#8C7356'} lineWidth={selected || active ? 1.6 : 0.8} transparent opacity={0.9} />
      ))}
    </group>
  );
}

function LabelProjector({ els, hovered, selected }: { els: React.RefObject<(HTMLSpanElement | null)[]>; hovered: string | null; selected: string | null }) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    regions.forEach((r, i) => {
      const el = els.current?.[i];
      if (!el) return;
      const [x, y] = regionCentroids[r.id];
      const on = r.id === hovered || r.id === selected;
      v.set(x - mapBounds.cx, DEPTH + (on ? 0.45 : 0.08), -(y - mapBounds.cy)).project(camera);
      el.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`;
    });
  });
  return null;
}

const HOME_CAM = new THREE.Vector3(0, 11.8, 7.6);
const INTRO_CAM = new THREE.Vector3(0, 14.2, 9.6);

function CameraRig({ selected, started, controls }: { selected: string | null; started: boolean; controls: React.RefObject<OrbitControlsImpl | null> }) {
  const { camera, size } = useThree();
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const aspect = size.width / size.height;
  const wide = size.width >= 900 && aspect >= 1.2;
  const narrow = !wide;
  const fit = wide ? 1 : Math.min(2.6, Math.max(1.1, 1.3 / aspect));

  useEffect(() => {
    const zoomOut = fit;
    if (selected) {
      const [x, y] = regionCentroids[selected];
      // map group is rotated -90° about X: local (x, y) -> world (x - cx, 0, -(y - cy))
      const t = new THREE.Vector3(x - mapBounds.cx, 0, -(y - mapBounds.cy));
      goal.current = { target: t, pos: t.clone().add(new THREE.Vector3(0, 6.2 * zoomOut, 4.2 * zoomOut)) };
    } else {
      // on wide screens the intro panel sits on the right (RTL), so frame the map to its left
      const t = new THREE.Vector3(!started && wide ? 2.3 : 0, 0, wide ? 0.3 : started ? 1.2 : -3.4 * fit);
      goal.current = { target: t, pos: t.clone().add((started ? HOME_CAM : INTRO_CAM).clone().multiplyScalar(zoomOut * (!started && !wide ? 1.2 : 1))) };
    }
  }, [selected, started, wide, fit]);

  useFrame((_, dt) => {
    const g = goal.current;
    const c = controls.current;
    if (!g || !c) return;
    const k = 1 - Math.pow(0.02, dt);
    camera.position.lerp(g.pos, k);
    c.target.lerp(g.target, k);
    c.update();
    if (camera.position.distanceTo(g.pos) < 0.02) goal.current = null; // hand control back to the user
  });
  return null;
}

function Scene(props: MapProps & { labelEls: React.RefObject<(HTMLSpanElement | null)[]> }) {
  const controls = useRef<OrbitControlsImpl>(null);
  return (
    <>
      <color attach="background" args={['#F6F1E6']} />
      <hemisphereLight args={['#FFF7EA', '#C4A477', 0.9]} />
      <directionalLight position={[-6, 12, 6]} intensity={1.6} color="#FFE9C9" castShadow shadow-mapSize={[1024, 1024]}>
        <orthographicCamera attach="shadow-camera" args={[-8, 8, 8, -8, 1, 40]} />
      </directionalLight>
      <group rotation={[-Math.PI / 2, 0, 0]} position={[-mapBounds.cx, 0, mapBounds.cy]}>
        {regions.map((r) => (
          <RegionMesh key={r.id} id={r.id} active={props.hovered === r.id} selected={props.selected === r.id} onHover={props.onHover} onSelect={props.onSelect} onEnter={props.onEnter} />
        ))}
      </group>
      <ContactShadows position={[0, -0.01, 0]} scale={22} blur={2.6} opacity={0.35} far={4} color="#392E26" frames={1} />
      <OrbitControls
        ref={controls}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={5}
        maxDistance={40}
        minPolarAngle={0.15}
        maxPolarAngle={1.05}
        minAzimuthAngle={-0.7}
        maxAzimuthAngle={0.7}
        rotateSpeed={0.55}
        zoomSpeed={0.7}
      />
      <LabelProjector els={props.labelEls} hovered={props.hovered} selected={props.selected} />
      <CameraRig selected={props.selected} started={props.started} controls={controls} />
    </>
  );
}

export default function SaudiMap(props: MapProps) {
  const [dpr, setDpr] = useState(1.5);
  const labelEls = useRef<(HTMLSpanElement | null)[]>([]);
  return (
    <div className="relative h-full w-full">
    <Canvas
      shadows
      dpr={dpr}
      camera={{ position: INTRO_CAM.toArray(), fov: 38, near: 0.1, far: 100 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => props.onHover(null)}
      aria-label="خريطة ثلاثية الأبعاد لمناطق المملكة العربية السعودية"
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))} />
      <Scene {...props} labelEls={labelEls} />
    </Canvas>
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {regions.map((r, i) => {
        const on = r.id === props.hovered || r.id === props.selected;
        return (
          <span
            key={r.id}
            ref={(n) => { labelEls.current[i] = n; }}
            dir="rtl"
            className={`absolute top-0 left-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold transition-[background-color,color,box-shadow] duration-300 sm:text-[13px] ${on ? "z-10 bg-brown text-ivory shadow-lg" : "text-brown/85 [text-shadow:0_1px_0_rgba(246,241,230,.9)]"}`}
          >
            {r.name}
          </span>
        );
      })}
    </div>
    </div>
  );
}
