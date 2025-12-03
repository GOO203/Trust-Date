import React, { useState, useEffect, useMemo } from 'react';
import { UserProfile, CurrentUser } from '../types';
import { Button } from '../components/Button';
import { X, Heart, RotateCcw, Info, MapPin } from 'lucide-react';
import { VerifiedBadge, SafeBadge } from '../components/Badge';
import { geminiService } from '../services/geminiService';
import { LiquidBackground, LiquidCard } from '../components/LiquidTheme';

interface SwipeDeckProps {
  profiles: UserProfile[];
  currentUser: CurrentUser;
  onMatch: (profile: UserProfile) => void;
}

export const SwipeDeck: React.FC<SwipeDeckProps> = ({ profiles: initialProfiles, currentUser, onMatch }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [lastDirection, setLastDirection] = useState<'left' | 'right' | null>(null);
  const [safetyAnalysis, setSafetyAnalysis] = useState<string | null>(null);

  const filteredProfiles = useMemo(() => {
    return initialProfiles.filter(p => {
      if (p.id === currentUser.id) return false;
      if (p.mode !== currentUser.mode) return false;
      if (!currentUser.preferences.genderInterest.includes(p.gender)) return false;
      if (p.age < currentUser.preferences.ageRange[0] || p.age > currentUser.preferences.ageRange[1]) return false;
      if (p.distance > currentUser.preferences.distanceMax) return false;
      return true;
    });
  }, [initialProfiles, currentUser.preferences, currentUser.mode]);

  const currentProfile = filteredProfiles[currentIndex];

  useEffect(() => {
    if (currentProfile) {
      geminiService.analyzeProfileSafety(currentProfile.bio).then(res => {
        if (res.score < 40) {
          setSafetyAnalysis("Safety Alert: Bio looks suspicious.");
        } else {
          setSafetyAnalysis(null);
        }
      });
    }
  }, [currentProfile]);

  const swipe = (dir: 'left' | 'right') => {
    setLastDirection(dir);
    if (dir === 'right') {
      onMatch(currentProfile);
    }
    setHistory([...history, currentIndex]);
    setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
        setLastDirection(null);
    }, 200);
  };

  const undo = () => {
    if (history.length === 0) return;
    const prevIndex = history[history.length - 1];
    const newHistory = history.slice(0, -1);
    setHistory(newHistory);
    setCurrentIndex(prevIndex);
  };

  if (!currentProfile) {
    return (
      <LiquidBackground className="flex items-center justify-center p-6 text-center">
        <LiquidCard>
            <div className="bg-violet-50 dark:bg-violet-900/30 p-6 rounded-full mb-4 mx-auto w-20 h-20 flex items-center justify-center">
              <SafeBadge />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">All caught up!</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-2 mb-6">
              You've seen everyone in <strong>{currentUser.mode}</strong> mode.
            </p>
            <Button variant="outline" onClick={() => window.location.reload()}>Refresh</Button>
        </LiquidCard>
      </LiquidBackground>
    );
  }

  return (
    <LiquidBackground className="flex flex-col p-4 pb-24">
      <div className="relative flex-1 mb-8 mt-2">
        <div 
          className={`absolute inset-0 bg-white dark:bg-gray-800 rounded-[32px] shadow-glass dark:shadow-glass-dark overflow-hidden border border-white/40 dark:border-white/10 transform transition-transform duration-300 origin-bottom ${
            lastDirection === 'left' ? '-translate-x-[150%] rotate-[-20deg] opacity-0' : 
            lastDirection === 'right' ? 'translate-x-[150%] rotate-[20deg] opacity-0' : ''
          }`}
        >
          {/* Image Section */}
          <div className="relative h-[65%] w-full">
            <img 
              src={currentProfile.photos[0]} 
              alt={currentProfile.name} 
              className="w-full h-full object-cover" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90" />
            
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-4xl font-bold text-white tracking-tight">{currentProfile.name}, {currentProfile.age}</h2>
                {currentProfile.isVerified && <VerifiedBadge />}
              </div>
              <div className="flex items-center text-white/80 gap-1.5 backdrop-blur-sm bg-black/20 self-start px-2 py-1 rounded-lg inline-flex">
                <MapPin size={14} />
                <span className="text-sm font-medium">{currentProfile.distance} miles away</span>
              </div>
            </div>
            
             <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-md border border-white/30 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
               {currentProfile.mode}
             </div>
          </div>

          {/* Info Section */}
          <div className="h-[35%] bg-white dark:bg-gray-900/95 backdrop-blur-xl p-6 relative">
             {safetyAnalysis && (
                <div className="absolute top-[-20px] left-6 right-6 bg-yellow-100/90 backdrop-blur text-yellow-800 text-xs px-3 py-2 rounded-xl flex items-center gap-2 shadow-sm border border-yellow-200">
                    <Info size={14} className="shrink-0"/>
                    {safetyAnalysis}
                </div>
             )}

            <div className="flex flex-wrap gap-2 mb-4">
              {currentProfile.interests.map(tag => (
                <span key={tag} className="px-3 py-1 bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-200 rounded-xl text-xs font-bold">
                  {tag}
                </span>
              ))}
            </div>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm line-clamp-3">{currentProfile.bio}</p>
            
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/10 grid grid-cols-2 gap-4 text-xs">
               <div>
                   <span className="font-bold text-gray-400 uppercase tracking-wide block mb-0.5">Job</span>
                   <span className="text-gray-800 dark:text-white font-medium">{currentProfile.job}</span>
               </div>
               <div>
                   <span className="font-bold text-gray-400 uppercase tracking-wide block mb-0.5">School</span>
                   <span className="text-gray-800 dark:text-white font-medium">{currentProfile.education}</span>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-8 px-4">
        <button 
            onClick={undo}
            disabled={history.length === 0}
            className="w-14 h-14 bg-white dark:bg-gray-800 text-yellow-500 rounded-full shadow-lg hover:bg-yellow-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-all border border-gray-100 dark:border-gray-700 flex items-center justify-center active:scale-95"
        >
            <RotateCcw size={22} />
        </button>

        <button 
            onClick={() => swipe('left')}
            className="w-16 h-16 bg-white dark:bg-gray-800 text-rose-500 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all border-2 border-transparent hover:border-rose-100 flex items-center justify-center"
        >
            <X size={36} strokeWidth={3} />
        </button>

        <button 
            onClick={() => swipe('right')}
            className="w-16 h-16 bg-gradient-to-tr from-violet-500 to-fuchsia-500 text-white rounded-full shadow-neon hover:scale-110 active:scale-95 transition-all flex items-center justify-center"
        >
            <Heart size={34} fill="white" />
        </button>
      </div>
    </LiquidBackground>
  );
};