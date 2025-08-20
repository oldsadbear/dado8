
import React, { useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import { Button } from "@/components/ui/button";
import * as THREE from "three";

const OCTAGON_FACE_COUNT = 8;
const RADIUS = 2.5;
const HEIGHT = 4;
const ANGLE_OFFSET = Math.PI / OCTAGON_FACE_COUNT; // Per centrare le facce

const getRandomFace = () =>
  Math.floor(Math.random() * OCTAGON_FACE_COUNT);

const PrismaNumerato = ({
  animatedRotation,
}: {
  animatedRotation: number;
}) => {
  const meshRef = useRef<THREE.Mesh>(null);

  // Allinea la mesh all’angolo ricevuto in prop
  React.useEffect(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y = animatedRotation;
    }
  }, [animatedRotation]);

  // Mostra numeri sulle facce laterali del prisma
  const getTextForSide = (idx: number) => {
    const angle = (2 * Math.PI * idx) / OCTAGON_FACE_COUNT + ANGLE_OFFSET;
    const x = Math.cos(angle) * RADIUS;
    const z = Math.sin(angle) * RADIUS;
    return (
      <Text
        key={idx}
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
  };

  return (
    <mesh ref={meshRef}>
      <cylinderGeometry args={[RADIUS, RADIUS, HEIGHT, OCTAGON_FACE_COUNT]} />
      <meshStandardMaterial color="#a78bfa" metalness={0.36} roughness={0.38} />
      {Array.from({ length: OCTAGON_FACE_COUNT }).map((_, idx) =>
        getTextForSide(idx)
      )}
    </mesh>
  );
};

const NumeroPrismaOttagonale: React.FC = () => {
  const [currentFace, setCurrentFace] = useState(0); // la faccia frontale (indice)
  const [animatedRotation, setAnimatedRotation] = useState(
    currentFace * ((2 * Math.PI) / OCTAGON_FACE_COUNT) + ANGLE_OFFSET
  );
  const [isSpinning, setIsSpinning] = useState(false);

  // Ruota su una faccia nuova casuale
  const spinToRandomFace = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    let newFace = getRandomFace();
    // Evitiamo che sia la stessa
    while (newFace === currentFace) {
      newFace = getRandomFace();
    }

    const currentAngle =
      currentFace * ((2 * Math.PI) / OCTAGON_FACE_COUNT) + ANGLE_OFFSET;
    // Numero di giri extra per animazione (almeno 2 giri completi)
    const extraTurns = 2;
    const deltaFace = ((newFace - currentFace + OCTAGON_FACE_COUNT) % OCTAGON_FACE_COUNT);
    const totalDelta =
      deltaFace * ((2 * Math.PI) / OCTAGON_FACE_COUNT) + extraTurns * 2 * Math.PI;

    const targetAngle = currentAngle + totalDelta;

    let start: number | null = null;
    const duration = 1400; // ms

    function animateStep(ts: number) {
      if (start === null) start = ts;
      const elapsed = ts - start;
      const t = Math.min(elapsed / duration, 1);
      // Ease-out
      const ease = 1 - Math.pow(1 - t, 3);
      const newAngle = currentAngle + (targetAngle - currentAngle) * ease;
      setAnimatedRotation(newAngle);

      if (t < 1) {
        requestAnimationFrame(animateStep);
      } else {
        // Correggi l’angolo esatto
        const landedAngle = newFace * ((2 * Math.PI) / OCTAGON_FACE_COUNT) + ANGLE_OFFSET;
        setAnimatedRotation(landedAngle);
        setCurrentFace(newFace);
        setIsSpinning(false);
      }
    }
    requestAnimationFrame(animateStep);
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full max-w-xl h-[400px] rounded-xl overflow-hidden bg-black/30 border border-white/10 mb-6">
        <Canvas camera={{ position: [7, 0, 0], fov: 45 }}>
          <ambientLight intensity={1.08} />
          <directionalLight position={[4, 4, 2]} intensity={1.5} />
          <PrismaNumerato animatedRotation={animatedRotation} />
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            // Limiti verticali, così vedi sempre una faccia frontale
            minPolarAngle={Math.PI / 2.23}
            maxPolarAngle={Math.PI / 2.23}
          />
        </Canvas>
      </div>
      <div className="w-full max-w-xs flex flex-col items-center bg-gradient-to-b from-violet-900/80 to-violet-950/80 rounded-b-xl pb-7 pt-4">
        <Button
          variant="default"
          size="lg"
          className={`mb-3 text-lg tracking-wide ${isSpinning ? "opacity-70 pointer-events-none" : ""}`}
          onClick={spinToRandomFace}
        >
          {isSpinning ? "Sto ruotando..." : "Ruota"}
        </Button>
        <div className="mt-1 text-center text-purple-100 text-lg select-none">
          Numero attuale: <b className="text-white text-2xl">{currentFace + 1}</b>
        </div>
      </div>
    </div>
  );
};

export default NumeroPrismaOttagonale;

