
import React from 'react';

interface NumberBallProps {
  num: number;
  isSelected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

export const NumberBall: React.FC<NumberBallProps> = ({ num, isSelected, onClick, disabled }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled && !isSelected}
      className={`
        relative w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center font-bold text-sm sm:text-base transition-all duration-300
        ${isSelected 
          ? 'bg-green-500 text-slate-900 scale-105 shadow-[0_0_20px_rgba(34,197,94,0.4)] z-10' 
          : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50 border border-white/5'}
        ${disabled && !isSelected ? 'opacity-20 cursor-not-allowed' : 'cursor-pointer'}
        overflow-hidden
      `}
    >
      <span className="relative z-10 mono tracking-tighter">
        {num.toString().padStart(2, '0')}
      </span>
      {isSelected && (
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
      )}
    </button>
  );
};
