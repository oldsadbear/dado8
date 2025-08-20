
import React, { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { Mesh, Texture } from 'three';

interface DiceProps {
  images: (string | null)[];
  isSpinning: boolean;
  onSpinComplete?: () => void;
  frontFaceIndex?: number | null;
}

const OctagonalDie: React.FC<DiceProps> = ({
  images,
  isSpinning,
  onSpinComplete,
  frontFaceIndex,
}) => {
  const meshRef = useRef<Mesh>(null);
  const [rotation, setRotation] = useState(0);
  const [spinSpeed, setSpinSpeed] = useState(0);
  const [snapped, setSnapped] = useState(false);

  const textureSources = images.map(img => img || '/placeholder.svg');
  const textures = useLoader(
    THREE.TextureLoader,
    textureSources
  );

  const materials = useMemo(() => {
    const arr: THREE.Material[] = [];
    arr.push(new THREE.MeshPhongMaterial({ color: 0x222222, shininess: 30 }));
    arr.push(new THREE.MeshPhongMaterial({ color: 0x222222, shininess: 30 }));
    for (let i = 0; i < 8; i++) {
      const t = textures[i] as Texture;
      t.wrapS = THREE.ClampToEdgeWrapping;
      t.wrapT = THREE.ClampToEdgeWrapping;
      t.flipY = false;
      arr.push(
        new THREE.MeshPhongMaterial({
          map: t,
          shininess: 10,
          transparent: !images[i],
        })
      );
    }
    return arr;
  }, [images, textures]);

  const geometry = useMemo(() => {
    const geo = new THREE.CylinderGeometry(2.5, 2.5, 4, 8, 1, false);
    geo.clearGroups();
    geo.addGroup(0, 24, 0); // top
    geo.addGroup(24, 24, 1); // bottom
    for (let i = 0; i < 8; i++) {
      geo.addGroup(48 + i * 6, 6, 2 + i); // side faces
    }
    return geo;
  }, []);

  // L’offset giusto da applicare SOLO al momento di snappare la faccia davanti (non nel faceAngles!)
  const ANGLE_OFFSET = Math.PI / 8;

  // Gli angoli per ciascuna faccia sono multipli esatti di 45°
  const faceAngles = useMemo(() => {
    // Nessun offset qui
    return Array.from({ length: 8 }, (_, i) => i * (Math.PI / 4));
  }, []);
  
  useEffect(() => {
    if (
      !isSpinning &&
      frontFaceIndex !== null &&
      frontFaceIndex !== undefined &&
      meshRef.current
    ) {
      // Applico il MEZZO settore come offset così la faccia va perfettamente davanti
      const targetRot = faceAngles[frontFaceIndex] + ANGLE_OFFSET;
      meshRef.current.rotation.y = targetRot;
      setRotation(targetRot);
      setSpinSpeed(0);
      setSnapped(true);
    } else if (isSpinning) {
      setSnapped(false);
    }
  }, [isSpinning, frontFaceIndex, faceAngles]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    if (isSpinning) {
      setSpinSpeed(prev => Math.min(15, prev + delta * 20));
      setRotation(prev => prev + spinSpeed * delta);
      meshRef.current.rotation.y = rotation;
    } else if (snapped) {
      meshRef.current.rotation.y = rotation;
      setSpinSpeed(0);
    } else if (spinSpeed > 0) {
      setSpinSpeed(prev => Math.max(0, prev - delta * 10));
      setRotation(prev => prev + spinSpeed * delta);
      meshRef.current.rotation.y = rotation;
      if (spinSpeed <= 0.1 && onSpinComplete) {
        onSpinComplete();
      }
    }
  });

  const dieRadius = 2.51;
  const displayedTexts: number[] = Array.from({ length: 8 }, (_, i) => i);

  // I testi sono già su ogni centro-faccia; il loro posizionamento resta invariato!
  const sideTextProps = (index: number) => {
    const angle = (index / 8) * Math.PI * 2 + ANGLE_OFFSET;
    const x = Math.cos(angle) * dieRadius;
    const z = Math.sin(angle) * dieRadius;
    const y = 0;
    return {
      position: [x, y, z] as [number, number, number],
      rotation: [0, Math.PI / 2 - angle, 0] as [number, number, number]
    };
  };

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={materials}
      castShadow
      receiveShadow
    >
      {displayedTexts.map(index => {
        const { position, rotation } = sideTextProps(index);
        return (
          <Text
            key={index}
            position={position}
            rotation={rotation}
            fontSize={1.2}
            color="white"
            anchorX="center"
            anchorY="middle"
            outlineColor="black"
            outlineWidth={0.24}
          >
            {index + 1}
          </Text>
        );
      })}
    </mesh>
  );
};

export default OctagonalDie;

