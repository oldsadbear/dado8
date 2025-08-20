
import React from "react";
import PrismaOttagonaleImmagini from "@/components/PrismaOttagonaleImmagini";

const PrismaImmagini = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-800 via-purple-900 to-violet-950 flex flex-col justify-center items-center p-6">
      {/* Rimosso il titolo */}
      <PrismaOttagonaleImmagini />
    </div>
  );
};

export default PrismaImmagini;
