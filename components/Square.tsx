
import React from 'react';
import { Player } from '../types';
import { BOARD_CONFIG } from '../constants';

interface SquareProps {
  id: number;
  players: Player[];
}

const Square: React.FC<SquareProps> = ({ id, players }) => {
  const isLadder = !!BOARD_CONFIG.ladders[id];
  const isSnake = !!BOARD_CONFIG.snakes[id];
  
  const occupyingPlayers = players.filter(p => p.position === id);

  return (
    <div className={`relative flex items-center justify-center w-full h-full border border-white/5 rounded-sm transition-all duration-300
      ${id % 2 === 0 ? 'bg-white/5' : 'bg-transparent'}
      ${isLadder ? 'border-emerald-500/30 bg-emerald-500/5' : ''}
      ${isSnake ? 'border-red-500/30 bg-red-500/5' : ''}
    `}>
      <span className="absolute top-1 left-1 text-[10px] text-gray-500 font-mono">
        {id}
      </span>
      
      {isLadder && (
        <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
          <svg className="w-full h-full text-emerald-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7 2v20h2V2H7zm8 0v20h2V2h-2zM9 6h6v2H9V6zm0 4h6v2H9v-2zm0 4h6v2H9v-2zm0 4h6v2H9v-2z"/>
          </svg>
        </div>
      )}

      {isSnake && (
        <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
          <svg className="w-full h-full text-red-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14h-2v-2h2v2zm0-4h-2V7h2v5z"/>
          </svg>
        </div>
      )}

      <div className="flex flex-wrap gap-1 items-center justify-center p-1">
        {occupyingPlayers.map(p => (
          <div
            key={p.id}
            className="w-4 h-4 rounded-full shadow-lg transform scale-125 transition-all duration-500 z-10"
            style={{ 
              backgroundColor: p.color,
              boxShadow: `0 0 8px ${p.color}`
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default Square;
