import React, { useEffect, useRef, useState, useCallback } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 20; // 20x20 grid = 400x400 canvas
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;
const INITIAL_SPEED = 120;

type Point = { x: number; y: number };

export default function SnakeGame({ onScoreChange, onGameOver }: { onScoreChange: (score: number) => void, onGameOver: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Point>({ x: 1, y: 0 });
  const [nextDirection, setNextDirection] = useState<Point>({ x: 1, y: 0 });
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [hasStarted, setHasStarted] = useState(false);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection({ x: 1, y: 0 });
    setNextDirection({ x: 1, y: 0 });
    setFood(generateFood([{ x: 10, y: 10 }]));
    setGameOver(false);
    setScore(0);
    setSpeed(INITIAL_SPEED);
    onScoreChange(0);
    setHasStarted(true);
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && hasStarted && !gameOver) {
        setIsPaused(p => !p);
        return;
      }

      if (!hasStarted || isPaused || gameOver) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction.y === 0) setNextDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction.y === 0) setNextDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction.x === 0) setNextDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction.x === 0) setNextDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, hasStarted, isPaused, gameOver]);

  useEffect(() => {
    if (!hasStarted || isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + nextDirection.x,
          y: head.y + nextDirection.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          onGameOver(score);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          onGameOver(score);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreChange(newScore);
          setFood(generateFood(newSnake));
          setSpeed(prev => Math.max(40, prev - 3)); // Increase speed
        } else {
          newSnake.pop();
        }

        setDirection(nextDirection);
        return newSnake;
      });
    };

    const gameLoop = setInterval(moveSnake, speed);
    return () => clearInterval(gameLoop);
  }, [nextDirection, food, gameOver, isPaused, hasStarted, score, speed, generateFood, onGameOver, onScoreChange]);

  // Draw game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas - raw black
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw grid lines (harsh magenta/cyan alternating)
    ctx.lineWidth = 1;
    for (let i = 0; i <= CANVAS_SIZE; i += CELL_SIZE) {
      ctx.strokeStyle = i % (CELL_SIZE * 2) === 0 ? 'rgba(255, 0, 255, 0.2)' : 'rgba(0, 255, 255, 0.2)';
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_SIZE, i);
      ctx.stroke();
    }

    // Draw food - blinking white/magenta square
    ctx.fillStyle = Date.now() % 500 < 250 ? '#ffffff' : '#ff00ff';
    ctx.fillRect(
      food.x * CELL_SIZE + 2,
      food.y * CELL_SIZE + 2,
      CELL_SIZE - 4,
      CELL_SIZE - 4
    );

    // Draw snake - jarring alternating colors
    snake.forEach((segment, index) => {
      if (index === 0) {
        ctx.fillStyle = '#ffffff'; // Head is white
      } else {
        ctx.fillStyle = index % 2 === 0 ? '#00ffff' : '#ff00ff'; // Body alternates cyan/magenta
      }
      
      ctx.fillRect(
        segment.x * CELL_SIZE,
        segment.y * CELL_SIZE,
        CELL_SIZE,
        CELL_SIZE
      );
      
      // Draw inner black square for glitchy look
      ctx.fillStyle = '#000000';
      ctx.fillRect(
        segment.x * CELL_SIZE + 4,
        segment.y * CELL_SIZE + 4,
        CELL_SIZE - 8,
        CELL_SIZE - 8
      );
    });

  }, [snake, food]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        className="block"
      />
      
      {(!hasStarted || gameOver || isPaused) && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-6 text-center border-4 border-[#ff00ff] m-2">
          {!hasStarted ? (
            <>
              <h2 className="text-4xl font-bold text-[#00ffff] mb-4 bg-black px-2 border-2 border-[#ff00ff] glitch-text" data-text="AWAITING_INPUT">AWAITING_INPUT</h2>
              <button 
                onClick={resetGame}
                className="px-6 py-3 bg-[#ff00ff] text-black font-bold text-xl hover:bg-[#00ffff] hover:text-black transition-none border-4 border-black outline outline-2 outline-[#ff00ff] hover:outline-[#00ffff]"
              >
                [EXECUTE_SEQUENCE]
              </button>
            </>
          ) : gameOver ? (
            <>
              <h2 className="text-5xl font-bold text-white bg-[#ff00ff] px-4 py-2 mb-2 glitch-text" data-text="FATAL_ERROR">FATAL_ERROR</h2>
              <p className="text-[#00ffff] text-2xl mb-6 bg-black border-2 border-[#00ffff] px-4 py-1">MEM_DUMP: {score}</p>
              <button 
                onClick={resetGame}
                className="px-6 py-3 bg-[#00ffff] text-black font-bold text-xl hover:bg-[#ff00ff] hover:text-black transition-none border-4 border-black outline outline-2 outline-[#00ffff] hover:outline-[#ff00ff]"
              >
                [REBOOT_SYSTEM]
              </button>
            </>
          ) : isPaused ? (
            <>
              <h2 className="text-4xl font-bold text-black bg-[#00ffff] px-4 py-2 mb-6 glitch-text" data-text="THREAD_SUSPENDED">THREAD_SUSPENDED</h2>
              <button 
                onClick={() => setIsPaused(false)}
                className="px-6 py-3 bg-transparent border-4 border-[#00ffff] text-[#00ffff] font-bold text-xl hover:bg-[#00ffff] hover:text-black transition-none"
              >
                [RESUME_EXECUTION]
              </button>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
