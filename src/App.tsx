import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  return (
    <div className="min-h-screen bg-black text-[#00ffff] font-mono flex flex-col items-center justify-center p-4 relative overflow-hidden uppercase">
      {/* Glitch & Noise Overlays */}
      <div className="noise-bg"></div>
      <div className="scanlines"></div>
      
      {/* Header */}
      <header className="z-10 w-full max-w-4xl flex flex-col md:flex-row justify-between items-center mb-8 border-b-4 border-[#ff00ff] pb-4 gap-4 tearing">
        <h1 className="text-4xl font-bold bg-black px-2 border-2 border-[#00ffff]">
          <span className="glitch-text" data-text="SYS.OP.SNAKE_V1.0">SYS.OP.SNAKE_V1.0</span>
        </h1>
        <div className="flex gap-8 text-2xl bg-black px-4 py-2 border-2 border-[#ff00ff]">
          <div className="flex items-center gap-2">
            <span className="text-[#ff00ff]">MAX_MEM: {highScore}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ffff]">CURR_MEM: {score}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="z-10 w-full max-w-4xl flex flex-col md:flex-row gap-8 items-start justify-center">
        {/* Game Container */}
        <div className="flex-1 flex justify-center w-full">
          <div className="relative p-2 bg-black border-4 border-[#00ffff] shadow-[8px_8px_0px_#ff00ff] tearing">
            <div className="bg-black overflow-hidden">
              <SnakeGame onScoreChange={setScore} onGameOver={(finalScore) => setHighScore(prev => Math.max(prev, finalScore))} />
            </div>
          </div>
        </div>

        {/* Sidebar / Music Player */}
        <div className="w-full md:w-80 flex flex-col gap-8">
          <MusicPlayer />
          
          {/* Instructions */}
          <div className="border-2 border-[#00ffff] bg-black p-6 shadow-[4px_4px_0px_#ff00ff] tearing">
            <h3 className="text-[#ff00ff] text-xl font-bold mb-4 flex items-center gap-2 border-b-2 border-[#00ffff] pb-2">
              <span className="w-3 h-3 bg-[#ff00ff] animate-ping"></span>
              INPUT_MATRIX
            </h3>
            <ul className="space-y-3 text-lg text-[#00ffff]">
              <li className="flex justify-between border-b border-[#ff00ff]/30 pb-1"><span>[W/UP]</span> <span className="text-[#ff00ff]">VECTOR_Y+</span></li>
              <li className="flex justify-between border-b border-[#ff00ff]/30 pb-1"><span>[S/DOWN]</span> <span className="text-[#ff00ff]">VECTOR_Y-</span></li>
              <li className="flex justify-between border-b border-[#ff00ff]/30 pb-1"><span>[A/LEFT]</span> <span className="text-[#ff00ff]">VECTOR_X-</span></li>
              <li className="flex justify-between border-b border-[#ff00ff]/30 pb-1"><span>[D/RIGHT]</span> <span className="text-[#ff00ff]">VECTOR_X+</span></li>
              <li className="flex justify-between pt-2"><span>[SPACE]</span> <span className="text-white bg-[#ff00ff] px-1">HALT_PROC</span></li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
