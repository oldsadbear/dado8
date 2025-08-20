import React, { useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, RotateCcw, Play } from 'lucide-react';
import OctagonalDie from './OctagonalDice';
import { toast } from 'sonner';

const DiceGame: React.FC = () => {
  const [images, setImages] = useState<(string | null)[]>(Array(8).fill(null));
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastResult, setLastResult] = useState<number | null>(null);
  const [frontFaceIndex, setFrontFaceIndex] = useState<number | null>(null);
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>(Array(8).fill(null));

  // Multi-upload handler (for uploading on face 1)
  const handleMultipleImages = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    let imgCount = 0;
    const newImages = [...images];
    // Find empty slots (facce senza immagine), fill in order
    let freeIndexes: number[] = [];
    newImages.forEach((val, idx) => {
      if (!val) freeIndexes.push(idx);
    });
    // Assign each file to the first available spot
    Array.from(files).forEach((file, i) => {
      if (i >= freeIndexes.length) return; // Over 8 facce: discard
      const reader = new FileReader();
      reader.onload = (e) => {
        newImages[freeIndexes[i]] = e.target?.result as string;
        setImages([...newImages]);
      };
      reader.readAsDataURL(file);
      imgCount++;
    });
    toast.success(`Sono state caricate ${Math.min(files.length, freeIndexes.length)} immagini!`);
    // Reset value for re-uploading same files if needed
    event.target.value = "";
  };

  // Single image change for remaining faces
  const handleImageUpload = (faceIndex: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newImages = [...images];
        newImages[faceIndex] = e.target?.result as string;
        setImages(newImages);
        toast.success(`Immagine caricata per la faccia ${faceIndex + 1}!`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setLastResult(null);
    setFrontFaceIndex(null);
    setTimeout(() => {
      setIsSpinning(false);
    }, Math.random() * 2000 + 3000);
  };

  const handleSpinComplete = () => {
    const result = Math.floor(Math.random() * 8) + 1;
    setLastResult(result);
    setFrontFaceIndex(result - 1); // Indice da 0 a 7
    toast.success(`Il dado si è fermato sulla faccia ${result}!`);
  };

  const resetImages = () => {
    setImages(Array(8).fill(null));
    setFrontFaceIndex(null);
    toast.info("Tutte le immagini sono state rimosse");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Dado Ottagonale 3D
          </h1>
          <p className="text-xl text-purple-200">
            Carica le tue immagini e fai girare il dado!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 3D Dice Canvas */}
          <div className="bg-black/20 rounded-2xl p-6 backdrop-blur-sm border border-white/10">
            <div className="h-96 rounded-xl overflow-hidden bg-gradient-to-b from-blue-900/50 to-purple-900/50">
              <Canvas camera={{ position: [6, 0, 0], fov: 45 }}>
                <ambientLight intensity={1.2} />
                <directionalLight position={[5, 5, 5]} intensity={2} castShadow />
                <pointLight position={[-5, 0, 5]} intensity={1} />
                <OctagonalDie 
                  images={images} 
                  isSpinning={isSpinning}
                  onSpinComplete={handleSpinComplete}
                  frontFaceIndex={frontFaceIndex}
                />
                <OrbitControls 
                  enablePan={false} 
                  minDistance={4} 
                  maxDistance={10}
                  enableDamping={true}
                  dampingFactor={0.05}
                  maxPolarAngle={Math.PI / 2}
                  minPolarAngle={Math.PI / 2}
                  target={[0, 0, 0]}
                />
                <Environment preset="night" />
              </Canvas>
            </div>
            
            <div className="flex gap-4 mt-6">
              <Button 
                onClick={handleSpin} 
                disabled={isSpinning}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3"
              >
                <Play className="w-5 h-5 mr-2" />
                {isSpinning ? 'Girando...' : 'Lancia il Dado'}
              </Button>
              
              <Button 
                onClick={resetImages}
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Reset
              </Button>
            </div>

            {lastResult && (
              <div className="mt-4 p-4 bg-green-500/20 border border-green-500/30 rounded-lg">
                <p className="text-center text-green-300 font-semibold">
                  Risultato: Faccia {lastResult}
                </p>
              </div>
            )}
          </div>

          {/* Image Upload Panel */}
          <div className="space-y-4">
            <Card className="bg-black/20 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Upload className="w-5 h-5 mr-2" />
                  Carica Immagini per le Facce
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* MULTI-UPLOAD SOLO SULLA PRIMA CASELLA */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Prima faccia: multi-upload */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-purple-200">
                      Faccia 1 (o carica più immagini)
                    </label>
                    <div className="relative">
                      <input
                        ref={el => fileInputRefs.current[0] = el}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleMultipleImages}
                        className="hidden"
                      />
                      <div 
                        onClick={() => fileInputRefs.current[0]?.click()}
                        className="w-full h-20 border-2 border-dashed border-white/30 rounded-lg cursor-pointer hover:border-purple-400 transition-colors bg-white/5 flex items-center justify-center group"
                      >
                        {images[0] ? (
                          <img 
                            src={images[0]!} 
                            alt="Faccia 1"
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <div className="text-center">
                            <Upload className="w-6 h-6 mx-auto text-white/50 group-hover:text-purple-400 transition-colors" />
                            <p className="text-xs text-white/50 group-hover:text-purple-400 transition-colors mt-1">
                              Clicca per caricare
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  {/* Facce 2-8: upload singolo */}
                  {Array.from({ length: 7 }, (_, idx) => {
                    const index = idx + 1;
                    return (
                      <div key={index} className="space-y-2">
                        <label className="text-sm font-medium text-purple-200">
                          Faccia {index + 1}
                        </label>
                        <div className="relative">
                          <input
                            ref={el => fileInputRefs.current[index] = el}
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(index, e)}
                            className="hidden"
                          />
                          <div 
                            onClick={() => fileInputRefs.current[index]?.click()}
                            className="w-full h-20 border-2 border-dashed border-white/30 rounded-lg cursor-pointer hover:border-purple-400 transition-colors bg-white/5 flex items-center justify-center group"
                          >
                            {images[index] ? (
                              <img 
                                src={images[index]!} 
                                alt={`Faccia ${index + 1}`}
                                className="w-full h-full object-cover rounded-lg"
                              />
                            ) : (
                              <div className="text-center">
                                <Upload className="w-6 h-6 mx-auto text-white/50 group-hover:text-purple-400 transition-colors" />
                                <p className="text-xs text-white/50 group-hover:text-purple-400 transition-colors mt-1">
                                  Clicca per caricare
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <p className="text-sm text-blue-200">
                    💡 <strong>Suggerimento:</strong> Puoi caricare più immagini dal primo selettore, saranno assegnate alle facce libere nell’ordine!
                    Le facce senza immagini mostreranno i numeri da 1 a 8.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiceGame;
