import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface BackButtonProps {
  onClick: () => void;
  label?: string;
  className?: string;
  dark?: boolean;
}

export const BackButton: React.FC<BackButtonProps> = ({ 
  onClick, 
  label = "Back", 
  className = "",
  dark = false
}) => {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-0.5 font-medium text-base active:opacity-50 transition-opacity z-50 ${
        dark ? 'text-white' : 'text-violet-600 dark:text-violet-400'
      } ${className}`}
    >
      <ChevronLeft size={26} strokeWidth={2.5} className="-ml-1.5" />
      <span className="-ml-0.5">{label}</span>
    </button>
  );
};