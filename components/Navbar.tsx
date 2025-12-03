import React from 'react';
import { ViewState } from '../types';
import { Layers, MessageCircle, User } from 'lucide-react';

interface NavbarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  unreadCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onChangeView, unreadCount }) => {
  const navItem = (view: ViewState, Icon: any, label: string) => {
    const isActive = currentView === view;
    return (
      <button
        onClick={() => onChangeView(view)}
        className={`relative group flex flex-col items-center justify-center w-full h-full transition-all duration-300 ${
          isActive ? '-translate-y-1' : ''
        }`}
      >
        <div className={`p-2 rounded-2xl transition-all duration-300 ${
          isActive 
            ? 'bg-gradient-to-tr from-violet-500/20 to-fuchsia-500/20 text-violet-600 dark:text-violet-300' 
            : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
        }`}>
            <Icon size={isActive ? 26 : 24} strokeWidth={isActive ? 2.5 : 2} />
        </div>
        
        {view === 'matches' && unreadCount > 0 && (
            <span className="absolute top-3 right-8 w-2.5 h-2.5 bg-fuchsia-500 rounded-full border-2 border-white dark:border-black shadow-neon" />
        )}
      </button>
    );
  };

  return (
    <div className="absolute bottom-0 w-full z-50 px-6 pb-6 pt-2 pointer-events-none">
        <div className="pointer-events-auto bg-white/80 dark:bg-black/80 backdrop-blur-xl border border-white/40 dark:border-white/10 rounded-[32px] h-20 flex items-center justify-around shadow-glass dark:shadow-glass-dark mx-auto max-w-sm">
            {navItem('swipe', Layers, 'Discover')}
            {navItem('matches', MessageCircle, 'Matches')}
            {navItem('profile', User, 'Profile')}
        </div>
    </div>
  );
};