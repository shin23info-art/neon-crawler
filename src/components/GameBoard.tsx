"use client";

import React, { useState, useEffect, useCallback } from 'react';

// --- 設定 ---
const GRID_SIZE = 10;
const INITIAL_MAP = [
  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  [0, 0, 1, 0, 1, 0, 1, 0, 1, 0],
  [0, 0, 0, 0, 1, 0, 0, 0, 1, 2],
  [1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
  [0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
  [0, 1, 1, 1, 1, 0, 1, 1, 1, 0],
  [2, 0, 0, 0, 1, 0, 0, 0, 0, 0],
  [1, 1, 1, 0, 1, 1, 1, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [3, 1, 1, 1, 1, 1, 1, 1, 1, 0],
];

export default function GameBoard() {
  // ステート管理
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [enemies, setEnemies] = useState([{ x: 9, y: 0 }, { x: 5, y: 4 }]);
  const [gameMap, setGameMap] = useState(INITIAL_MAP);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<"PLAYING" | "WON" | "LOST">("PLAYING");

  // ゲームリセット
  const resetGame = () => {
    setPlayerPos({ x: 0, y: 0 });
    setEnemies([{ x: 9, y: 0 }, { x: 5, y: 4 }]);
    setGameMap(INITIAL_MAP);
    setScore(0);
    setGameState("PLAYING");
  };

  // プレイヤーの移動
  const movePlayer = useCallback((dx: number, dy: number) => {
    if (gameState !== "PLAYING") return;

    setPlayerPos((prev) => {
      const nx = prev.x + dx;
      const ny = prev.y + dy;

      // 衝突判定: 壁または画面外
      if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE || gameMap[ny][nx] === 1) {
        return prev;
      }
      return { x: nx, y: ny };
    });
  }, [gameMap, gameState]);

  // キーボードイベント
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") movePlayer(0, -1);
      if (e.key === "ArrowDown") movePlayer(0, 1);
      if (e.key === "ArrowLeft") movePlayer(-1, 0);
      if (e.key === "ArrowRight") movePlayer(1, 0);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [movePlayer]);

  // アイテム取得とゴール判定
  useEffect(() => {
    const cell = gameMap[playerPos.y][playerPos.x];
    if (cell === 2) {
      const newMap = gameMap.map(row => [...row]);
      newMap[playerPos.y][playerPos.x] = 0;
      setGameMap(newMap);
      setScore(s => s + 500);
    } else if (cell === 3) {
      setGameState("WON");
    }
  }, [playerPos, gameMap]);

  // 敵の自動移動
  useEffect(() => {
    if (gameState !== "PLAYING") return;

    const interval = setInterval(() => {
      setEnemies((prevEnemies) => 
        prevEnemies.map(enemy => {
          const directions = [{x:1,y:0}, {x:-1,y:0}, {x:0,y:1}, {x:0,y:-1}];
          const dir = directions[Math.floor(Math.random() * directions.length)];
          const nx = enemy.x + dir.x;
          const ny = enemy.y + dir.y;

          if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE && gameMap[ny][nx] !== 1) {
            return { x: nx, y: ny };
          }
          return enemy;
        })
      );
    }, 500);

    return () => clearInterval(interval);
  }, [gameMap, gameState]);

  // 敵との接触判定
  useEffect(() => {
    const hit = enemies.some(e => e.x === playerPos.x && e.y === playerPos.y);
    if (hit) setGameState("LOST");
  }, [playerPos, enemies]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white font-mono p-4">
      {/* ヘッダー UI */}
      <div className="mb-6 text-center">
        <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 mb-2 italic">
          NEON CRAWLER
        </h1>
        <div className="flex gap-8 justify-center text-xl">
          <p className="text-cyan-400">SCORE: <span className="text-white">{score}</span></p>
          <p className="text-pink-500">LIFE: <span className="text-white">{gameState === "LOST" ? "0" : "1"}</span></p>
        </div>
      </div>

      {/* ゲームグリッド */}
      <div className="relative border-4 border-cyan-900 p-2 bg-slate-900 rounded-xl shadow-[0_0_50px_rgba(6,182,212,0.2)]">
        <div 
          className="grid gap-1" 
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        >
          {gameMap.map((row, y) => 
            row.map((cell, x) => {
              const isPlayer = playerPos.x === x && playerPos.y === y;
              const isEnemy = enemies.some(e => e.x === x && e.y === y);
              
              return (
                <div
                  key={`${x}-${y}`}
                  className={`w-10 h-10 sm:w-14 sm:h-14 border border-slate-800 flex items-center justify-center rounded-sm transition-all duration-200
                    ${cell === 1 ? "bg-slate-700 shadow-inner" : "bg-slate-950"}
                  `}
                >
                  {isPlayer ? (
                    <div className="text-2xl animate-bounce drop-shadow-[0_0_10px_#22d3ee]">🚀</div>
                  ) : isEnemy ? (
                    <div className="text-2xl drop-shadow-[0_0_10px_#f472b6]">👾</div>
                  ) : cell === 2 ? (
                    <div className="text-xl animate-pulse">💎</div>
                  ) : cell === 3 ? (
                    <div className="text-2xl">🏁</div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>

        {/* オーバーレイ (ゲーム終了時) */}
        {gameState !== "PLAYING" && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-lg backdrop-blur-sm transition-all">
            <h2 className={`text-4xl font-bold mb-4 ${gameState === "WON" ? "text-cyan-400" : "text-pink-500"}`}>
              {gameState === "WON" ? "MISSION COMPLETE" : "GAME OVER"}
            </h2>
            <p className="text-xl mb-6 text-white">Final Score: {score}</p>
            <button 
              onClick={resetGame}
              className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-full font-bold shadow-lg shadow-cyan-900/50 transition-transform active:scale-95"
            >
              TRY AGAIN
            </button>
          </div>
        )}
      </div>

      <p className="mt-8 text-slate-500 text-sm animate-pulse">
        USE ARROW KEYS TO SURVIVE
      </p>
    </div>
  );
}