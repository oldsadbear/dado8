import React, { useRef, useState } from "react";
import { Canvas, useLoader } from "@react-three/fiber";
import { OrbitControls, Text, useTexture } from "@react-three/drei";
import { Button } from "@/components/ui/button";
import * as THREE from "three";

const OCTAGON_FACE_COUNT = 8;
const RADIUS = 2.5;
const HEIGHT = 1.8; 
const ANGLE_OFFSET = Math.PI / OCTAGON_FACE_COUNT;

const getRandomFace = () =>
  Math.floor(Math.random() * OCTAGON_FACE_COUNT);

function getSafeUrl(file: File) {
  return URL.createObjectURL(file);
}

const PrismaImmagini = ({
  animatedRotation,
  images,
}: {
  animatedRotation: number;
  images: (string | null)[];
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const textures = useTexture(
    images.map((img) => img || "/placeholder.svg")
  );

  React.useEffect(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y = animatedRotation;
    }
  }, [animatedRotation]);

  // Render one plane/numero per faccia, come children della mesh del prisma
  const renderFaceContents = () => {
    return Array.from({ length: OCTAGON_FACE_COUNT }).map((_, idx) => {
      const angle = (2 * Math.PI * idx) / OCTAGON_FACE_COUNT + ANGLE_OFFSET;
      const x = Math.cos(angle) * RADIUS;
      const z = Math.sin(angle) * RADIUS;

      if (images[idx]) {
        return (
          <mesh
            key={`img-${idx}`}
            position={[x, 0, z]}
            rotation={[0, Math.PI / 2 - angle, 0]}
          >
            <planeGeometry args={[1.8, 1.8]} />
            <meshBasicMaterial
              map={textures[idx]}
              transparent
              toneMapped={false}
            />
          </mesh>
        );
      } else {
        return (
          <Text
            key={`num-${idx}`}
            position={[x, 0, z]}
            rotation={[0, Math.PI / 2 - angle, 0]}
            fontSize={1.1}
            color="white"
            anchorX="center"
            anchorY="middle"
            outlineColor="black"
            outlineWidth={0.19}
          >
            {idx + 1}
          </Text>
        );
      }
    });
  };

  return (
    <group>
      <mesh ref={meshRef}>
        <cylinderGeometry args={[RADIUS, RADIUS, HEIGHT, OCTAGON_FACE_COUNT]} />
        <meshStandardMaterial color="#a78bfa" metalness={0.36} roughness={0.38} />
        {/* Le immagini e i numeri sono figli della mesh: ora ruotano insieme */}
        {renderFaceContents()}
      </mesh>
    </group>
  );
};

const PrismaOttagonaleImmagini: React.FC = () => {
  const [currentFace, setCurrentFace] = useState(0);
  const [animatedRotation, setAnimatedRotation] = useState(
    currentFace * ((2 * Math.PI) / OCTAGON_FACE_COUNT) + ANGLE_OFFSET
  );
  const [isSpinning, setIsSpinning] = useState(false);
  const [images, setImages] = useState<(string | null)[]>(Array(8).fill(null));

  const spinToRandomFace = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    let newFace = getRandomFace();
    while (newFace === currentFace) {
      newFace = getRandomFace();
    }
    const currentAngle =
      currentFace * ((2 * Math.PI) / OCTAGON_FACE_COUNT) + ANGLE_OFFSET;
    const extraTurns = 2;
    const deltaFace =
      ((newFace - currentFace + OCTAGON_FACE_COUNT) % OCTAGON_FACE_COUNT);
    const totalDelta =
      deltaFace * ((2 * Math.PI) / OCTAGON_FACE_COUNT) +
      extraTurns * 2 * Math.PI;

    const targetAngle = currentAngle + totalDelta;

    let start: number | null = null;
    const duration = 1400;
    function animateStep(ts: number) {
      if (start === null) start = ts;
      const elapsed = ts - start;
      const t = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      const newAngle = currentAngle + (targetAngle - currentAngle) * ease;
      setAnimatedRotation(newAngle);

      if (t < 1) {
        requestAnimationFrame(animateStep);
      } else {
        const landedAngle =
          newFace * ((2 * Math.PI) / OCTAGON_FACE_COUNT) + ANGLE_OFFSET;
        setAnimatedRotation(landedAngle);
        setCurrentFace(newFace);
        setIsSpinning(false);
      }
    }
    requestAnimationFrame(animateStep);
  };

  // File input handler; expects max 8 images
  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    // Keep in order, max 8
    const arr = Array.from(files).slice(0, 8);
    const imgs: (string | null)[] = Array(8).fill(null);
    arr.forEach((f, i) => {
      imgs[i] = getSafeUrl(f);
    });
    setImages(imgs);
  };

  // Reset image URLs on unmount to release object URLs
  React.useEffect(() => {
    return () => {
      images.forEach(url => {
        if (url && url.startsWith("blob:")) URL.revokeObjectURL(url);
      });
    };
    // eslint-disable-next-line
  }, []);

  return (
    <div className="w-full flex flex-col items-center">
      {/* Input immagini e thumbnail */}
      <div className="mb-1 flex flex-col items-center gap-1 w-full max-w-[398px]">
        <label className="block w-full">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesChange}
            className="hidden"
          />
          <span className="inline-block w-full bg-violet-950 rounded border border-white/20 px-4 py-2 text-base text-white cursor-pointer hover:bg-violet-900 transition-colors file:bg-violet-900 file:text-blue-200 file:border-0 select-none text-center">
            Scegli immagini...
          </span>
        </label>
        <div className="flex flex-nowrap gap-1 overflow-x-auto max-w-full">
          {images.map((img, idx) =>
            img ? (
              <img
                key={idx}
                src={img}
                alt={`Faccia ${idx + 1}`}
                className="w-10 h-10 rounded border border-purple-400 object-cover"
              />
            ) : (
              <div key={idx} className="w-10 h-10 rounded border border-dashed border-gray-400 flex items-center justify-center text-gray-400 bg-violet-900/40 font-bold">
                {idx + 1}
              </div>
            )
          )}
        </div>
      </div>
      {/* Riquadro prisma, dimensioni originali */}
      <div className="w-full max-w-xl h-[400px] rounded-xl overflow-hidden mb-2">
        <Canvas camera={{ position: [7, 0, 0], fov: 45 }}>
          <ambientLight intensity={1.08} />
          <directionalLight position={[4, 4, 2]} intensity={1.5} />
          <PrismaImmagini animatedRotation={animatedRotation} images={images} />
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            minPolarAngle={Math.PI / 2.23}
            maxPolarAngle={Math.PI / 2.23}
          />
        </Canvas>
      </div>
      <div className="w-full max-w-xs flex flex-col items-center rounded-b-xl pt-1 pb-2">
        <Button
          variant="default"
          size="lg"
          className={`mb-0 text-lg tracking-wide ${isSpinning ? "opacity-70 pointer-events-none" : ""}`}
          onClick={spinToRandomFace}
        >
          {isSpinning ? "Sto ruotando..." : "Ruota"}
        </Button>
      </div>
    </div>
  );
};

export default PrismaOttagonaleImmagini;
