import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bounds, ContactShadows, Environment, Html, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url, false); // no remote Draco decoder
  return <primitive object={scene} />;
}

/** Genuine 3D viewer for GLB dish models: 360° rotation, zoom, studio lighting and soft contact shadows. */
export default function ModelViewer({ url, label }: { url: string; label: string }) {
  return (
    <div className="aspect-square w-full overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_50%_40%,#fffaf0,#e9dfcb)] ring-1 ring-gold/40">
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 1.2, 2.6], fov: 35 }} aria-label={`نموذج ثلاثي الأبعاد: ${label}`}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 5, 2]} intensity={1.6} castShadow />
        <Suspense fallback={<Html center><span className="text-sm text-brown/70">جارٍ تحميل النموذج…</span></Html>}>
          {/* local studio lighting, no external HDR download */}
          <Environment resolution={128}>
            <Lightformer intensity={2} position={[0, 4, 2]} scale={[6, 2, 1]} color="#fff4e0" />
            <Lightformer intensity={1} position={[-4, 1, -2]} scale={[3, 3, 1]} color="#c4a477" />
            <Lightformer intensity={0.8} position={[4, 1, 3]} scale={[3, 3, 1]} />
          </Environment>
          <Bounds fit clip observe margin={1.2}>
            <Model url={url} />
          </Bounds>
          <ContactShadows position={[0, -0.01, 0]} opacity={0.45} blur={2.4} scale={4} far={2} />
        </Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={0.8} maxDistance={6} autoRotate autoRotateSpeed={0.8} />
      </Canvas>
    </div>
  );
}
