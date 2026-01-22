
import React from 'react';

interface DiceProps {
  value: number | null;
  isRolling: boolean;
  onRoll: () => void;
  disabled: boolean;
}

const Dice: React.FC<DiceProps> = ({ value, isRolling, onRoll, disabled }) => {
  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={onRoll}
        disabled={disabled || isRolling}
        className={`
          group relative w-24 h-24 rounded-2xl glass flex items-center justify-center transition-all duration-300
          ${disabled || isRolling ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 active:scale-95 cursor-pointer neon-border'}
        `}
      >
        <div className={`
          text-4xl font-bold font-mono transition-all duration-300
          ${isRolling ? 'animate-bounce blur-[2px]' : ''}
          ${value ? 'text-blue-400' : 'text-gray-600'}
        `}>
          {isRolling ? '?' : (value || '🎲')}
        </div>
        
        {/* Glow effect */}
        {!disabled && !isRolling && (
          <div className="absolute inset-0 rounded-2xl bg-blue-500/10 blur-xl group-hover:bg-blue-500/20 transition-all"></div>
        )}
      </button>
      <span className="text-xs uppercase tracking-widest text-gray-500 font-bold">
        {isRolling ? 'Casting Fates...' : 'Roll Dice'}
      </span>
    </div>
  );
};

export default Dice;
