import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { Atmosphere } from '../data/regions';
import { DEPTH_AMOUNT, type ViewState } from './heritageMath';

const ATMO: Record<Atmosphere, number> = { calm: 0, glow: 1, mist: 2, dust: 3, sea: 4 };

const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const frag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uPointer;
uniform float uZoom, uTime, uScreenAspect, uImageAspect, uFocus, uDepthAmt, uReveal;
uniform int uAtmo;
uniform vec3 uTint;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
float depthAt(float sy) { float t = clamp((0.95 - sy) / 0.9, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }

vec2 cover(vec2 s) {
  if (uScreenAspect > uImageAspect) {
    float h = uImageAspect / uScreenAspect;
    float c = clamp(1.0 - uFocus / 100.0, h * 0.5, 1.0 - h * 0.5);
    return vec2(s.x, (s.y - 0.5) * h + c);
  }
  float w = uScreenAspect / uImageAspect;
  return vec2((s.x - 0.5) * w + 0.5, s.y);
}

void main() {
  vec2 s = vUv;
  float d = depthAt(s.y);
  vec2 s1 = s - uPointer * d * uDepthAmt;
  vec2 s2 = (s1 - 0.5) / uZoom + 0.5;
  vec3 col = texture2D(uTex, cover(s2)).rgb;

  // warm, gentle grade
  col = mix(col, col * uTint, 0.12);
  col = pow(col, vec3(0.97));

  if (uAtmo == 1) { // golden light drifting across the scene
    vec2 lp = vec2(0.15 + 0.1 * sin(uTime * 0.07), 1.05);
    float g = smoothstep(0.9, 0.0, distance(s * vec2(uScreenAspect, 1.0), lp * vec2(uScreenAspect, 1.0)));
    col += vec3(1.0, 0.82, 0.55) * g * 0.16;
  } else if (uAtmo == 2) { // mountain mist
    float m = fbm(s * vec2(3.0, 5.0) + vec2(uTime * 0.025, 0.0));
    float band = smoothstep(0.35, 0.95, s.y) * (0.55 + 0.45 * sin(uTime * 0.05));
    col = mix(col, vec3(0.97, 0.96, 0.93), m * band * 0.42);
  } else if (uAtmo == 3) { // warm desert haze
    float h = fbm(s * vec2(2.0, 3.0) + vec2(uTime * 0.04, uTime * 0.01));
    col = mix(col, vec3(0.93, 0.82, 0.66), h * smoothstep(0.15, 0.75, s.y) * 0.22);
  } else if (uAtmo == 4) { // coastal shimmer and sea breeze light
    float sh = fbm(s * vec2(8.0, 3.0) + vec2(uTime * 0.12, 0.0));
    col += vec3(0.85, 0.95, 1.0) * smoothstep(0.55, 0.85, sh) * smoothstep(0.55, 1.0, s.y) * 0.12;
  }

  // vignette + bottom shade for legible captions
  float vig = smoothstep(1.15, 0.35, length((s - 0.5) * vec2(1.25, 1.0)));
  col *= mix(0.78, 1.0, vig);
  col = mix(col, col * 0.62, smoothstep(0.38, 0.0, s.y) * 0.75);

  col = mix(vec3(0.965, 0.945, 0.902), col, clamp(uReveal, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

function Dust({ color, count = 90 }: { color: string; count?: number }) {
  const ref = useRef<THREE.Points>(null!);
  const { positions, speeds } = useMemo(() => {
    const p = new Float32Array(count * 3), sp = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      p[i * 3] = Math.random() * 2 - 1; p[i * 3 + 1] = Math.random() * 2 - 1; p[i * 3 + 2] = 0;
      sp[i] = 0.01 + Math.random() * 0.03;
    }
    return { positions: p, speeds: sp };
  }, [count]);
  useFrame((_, dt) => {
    const a = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let x = a.getX(i) - speeds[i] * dt * 3;
      let y = a.getY(i) + Math.sin((x + i) * 3) * dt * 0.02;
      if (x < -1.05) { x = 1.05; y = Math.random() * 2 - 1; }
      a.setXY(i, x, y);
    }
    a.needsUpdate = true;
  });
  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={{ uColor: { value: new THREE.Color(color) } }}
        vertexShader={`void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); gl_PointSize = 3.0; }`}
        fragmentShader={`uniform vec3 uColor; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * 0.55); }`}
      />
    </points>
  );
}

function Plane({ src, focusY, atmosphere, sacred, view, reduced, onAspect }: Props & { onAspect: (a: number) => void }) {
  const tex = useTexture(src);
  const { size } = useThree();
  const target = useRef({ x: 0, y: 0 });
  const t0 = useRef(performance.now());

  useEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    const img = tex.image as HTMLImageElement;
    onAspect(img.width / img.height);
  }, [tex, onAspect]);

  useEffect(() => {
    if (reduced) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [reduced]);

  const uniforms = useMemo(
    () => ({
      uTex: { value: tex }, uPointer: { value: new THREE.Vector2() }, uZoom: { value: 1.06 }, uTime: { value: 0 },
      uScreenAspect: { value: 1 }, uImageAspect: { value: 1 }, uFocus: { value: focusY }, uDepthAmt: { value: sacred ? 0 : DEPTH_AMOUNT },
      uReveal: { value: 0 }, uAtmo: { value: reduced ? 0 : ATMO[atmosphere] }, uTint: { value: new THREE.Color('#FFE6C4') },
    }),
    [tex, focusY, sacred, atmosphere, reduced],
  );

  const matRef = useRef<THREE.ShaderMaterial>(null!);
  useFrame((_, dt) => {
    const u = matRef.current?.uniforms as typeof uniforms | undefined;
    if (!u) return;
    const t = (performance.now() - t0.current) / 1000;
    const img = tex.image as HTMLImageElement;
    // gentle autonomous drift when no mouse (touch devices) so the scene keeps a sense of depth
    const auto = reduced ? 0 : 0.5;
    const tx = target.current.x + Math.sin(t * 0.18) * auto * 0.6;
    const ty = target.current.y + Math.cos(t * 0.13) * auto * 0.3;
    const k = 1 - Math.pow(0.04, dt);
    view.px += (tx - view.px) * k;
    view.py += (ty - view.py) * k;
    if (reduced) { view.px = 0; view.py = 0; }
    view.zoom = reduced ? 1.04 : (sacred ? 1.045 : 1.06) + Math.sin(t * 0.06) * (sacred ? 0.012 : 0.02);
    view.time = t;
    u.uPointer.value.set(sacred ? 0 : view.px, sacred ? 0 : view.py);
    u.uZoom.value = view.zoom;
    u.uTime.value = t;
    u.uScreenAspect.value = size.width / size.height;
    u.uImageAspect.value = img.width / img.height;
    u.uReveal.value = Math.min(1, u.uReveal.value + dt * 0.8);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={matRef} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} depthTest={false} />
    </mesh>
  );
}

interface Props {
  src: string;
  focusY: number;
  atmosphere: Atmosphere;
  sacred: boolean;
  view: ViewState;
  reduced: boolean;
}

export default function HeritageScene(props: Props & { onAspect: (a: number) => void }) {
  const [dpr] = useState(() => Math.min(1.5, window.devicePixelRatio || 1));
  return (
    <Canvas dpr={dpr} gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }} flat linear={false} aria-hidden>
      <Plane {...props} />
      {!props.reduced && props.atmosphere === 'dust' && <Dust color="#F3DDB6" />}
      {!props.reduced && props.atmosphere === 'sea' && <Dust color="#FFFFFF" count={40} />}
    </Canvas>
  );
}
