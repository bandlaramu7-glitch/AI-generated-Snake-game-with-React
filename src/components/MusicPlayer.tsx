import React, { useState, useRef, useEffect } from 'react';

const TRACKS = [
  {
    id: 1,
    title: "ERR_01: NEON_GEN",
    artist: "AI_SYNTH_CORE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "ERR_02: CYBER_DREAM",
    artist: "AI_SYNTH_CORE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 3,
    title: "ERR_03: DIGI_HORIZON",
    artist: "AI_SYNTH_CORE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const track = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    nextTrack();
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <div className="border-2 border-[#ff00ff] bg-black p-6 shadow-[4px_4px_0px_#00ffff] tearing">
      <audio
        ref={audioRef}
        src={track.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
      
      <div className="flex items-center justify-between mb-6 border-b-2 border-[#00ffff] pb-2">
        <h3 className="text-[#00ffff] text-xl font-bold flex items-center gap-2">
          [AUDIO_PROC]
        </h3>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((bar) => (
            <div 
              key={bar} 
              className={`w-2 bg-[#ff00ff] ${isPlaying ? 'animate-pulse' : 'opacity-30'}`}
              style={{ 
                height: isPlaying ? `${Math.random() * 16 + 4}px` : '4px',
                animationDelay: `${bar * 0.1}s`
              }}
            ></div>
          ))}
        </div>
      </div>

      <div className="mb-6 bg-[#00ffff] text-black p-2">
        <div className="text-xl font-bold truncate">
          &gt; {track.title}
        </div>
        <div className="text-sm font-bold">
          PID: {track.artist}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-4 w-full bg-black border-2 border-[#ff00ff] mb-6 relative">
        <div 
          className="h-full bg-[#00ffff] transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        ></div>
        <div className="absolute inset-0 flex items-center justify-center text-[10px] text-black font-bold mix-blend-difference">
          BUFFERING... {Math.round(progress)}%
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <button 
          onClick={toggleMute}
          className="text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black px-2 py-1 border-2 border-transparent hover:border-black transition-colors font-bold"
        >
          {isMuted ? '[MUTE:ON]' : '[MUTE:OFF]'}
        </button>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={prevTrack}
            className="px-3 py-1 bg-black border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black font-bold"
          >
            &lt;&lt;
          </button>
          
          <button 
            onClick={togglePlay}
            className="px-4 py-1 bg-[#ff00ff] border-2 border-[#ff00ff] text-black hover:bg-black hover:text-[#ff00ff] font-bold"
          >
            {isPlaying ? 'PAUSE' : 'EXECUTE'}
          </button>
          
          <button 
            onClick={nextTrack}
            className="px-3 py-1 bg-black border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black font-bold"
          >
            &gt;&gt;
          </button>
        </div>
      </div>
    </div>
  );
}
