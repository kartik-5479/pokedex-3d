import { Suspense, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Center, ContactShadows, Environment, OrbitControls, useGLTF } from '@react-three/drei';

function GlbModel({ url, scale = 1.6 }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);

  useEffect(() => {
    cloned.traverse(child => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [cloned]);

  return (
    <Center>
      <primitive object={cloned} scale={scale} />
    </Center>
  );
}

export default function ModelViewer({
  url,
  fallbackImage,
  alt = '3D Pokémon Model',
  autoRotate = true,
  enableZoom = false,
  scale = 1.6,
}) {
  if (!url) {
    return (
      <img
        src={fallbackImage}
        alt={alt}
        className="pk-artwork"
        draggable={false}
      />
    );
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        cursor: 'grab',
      }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.4, 4.2], fov: 38 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 5]} intensity={1.35} castShadow />
        <directionalLight position={[-4, -2, -4]} intensity={0.4} />

        <Suspense fallback={null}>
          <GlbModel url={url} scale={scale} />
          <Environment preset="city" />
          <ContactShadows
            position={[0, -1.25, 0]}
            opacity={0.35}
            scale={5}
            blur={2.4}
            far={3}
          />
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableZoom={enableZoom}
          autoRotate={autoRotate}
          autoRotateSpeed={2.2}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
    </div>
  );
}
