import React from 'react';
import { Match } from '../types';
import { MessageCircle } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { LiquidBackground, LiquidHeader, LiquidGlass } from '../components/LiquidTheme';

interface MatchesProps {
  matches: Match[];
  onSelectMatch: (match: Match) => void;
  onBack: () => void;
}

export const Matches: React.FC<MatchesProps> = ({ matches, onSelectMatch, onBack }) => {
  return (
    <LiquidBackground>
      <LiquidHeader className="flex items-center gap-2">
         <BackButton onClick={onBack} label="Discover" />
         <h1 className="text-xl font-bold text-gray-900 dark:text-white ml-2">Matches</h1>
      </LiquidHeader>

      <div className="flex-1 overflow-y-auto p-4 pb-24">
        {matches.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-2/3 text-center text-gray-500 dark:text-gray-400">
                <div className="w-24 h-24 bg-white/50 dark:bg-white/10 backdrop-blur rounded-full flex items-center justify-center mb-4 shadow-glass">
                    <MessageCircle size={40} className="text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white">No Matches Yet</h3>
                <p className="mt-2 max-w-xs opacity-70">Keep swiping! Your perfect match is just a swipe away.</p>
            </div>
        ) : (
            <>
                <h2 className="text-xs font-bold mb-4 text-gray-500 dark:text-gray-400 uppercase tracking-wide ml-1">New Matches</h2>
                
                <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide mb-2 px-1">
                    {matches.map(match => (
                    <div key={match.id} onClick={() => onSelectMatch(match)} className="flex flex-col items-center gap-2 cursor-pointer shrink-0 group">
                        <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-violet-500 to-fuchsia-500 shadow-lg group-active:scale-95 transition-transform">
                            <img src={match.profile.photos[0]} className="w-full h-full rounded-full object-cover border-2 border-white dark:border-gray-900" alt={match.profile.name} />
                        </div>
                        <span className="text-xs font-bold text-gray-700 dark:text-gray-200">{match.profile.name}</span>
                    </div>
                    ))}
                </div>

                <h2 className="text-xs font-bold mb-4 text-gray-500 dark:text-gray-400 uppercase tracking-wide ml-1">Conversations</h2>
                <div className="space-y-3">
                    {matches.map(match => {
                        const lastMsg = match.messages[match.messages.length - 1];
                        return (
                            <LiquidGlass 
                                key={match.id} 
                                onClick={() => onSelectMatch(match)}
                                className="flex items-center gap-4 p-3 shadow-glass-sm hover:bg-white/60 dark:hover:bg-white/10"
                            >
                                <img src={match.profile.photos[0]} className="w-14 h-14 rounded-full object-cover shadow-sm" alt={match.profile.name} />
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h4 className="font-bold text-gray-900 dark:text-white truncate">{match.profile.name}</h4>
                                        <span className="text-[10px] font-bold text-gray-400 uppercase">
                                            {lastMsg ? new Date(lastMsg.timestamp).toLocaleDateString(undefined, {month:'short', day:'numeric'}) : 'NEW'}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate font-medium">
                                        {lastMsg ? lastMsg.content : 'Start the conversation...'}
                                    </p>
                                </div>
                            </LiquidGlass>
                        );
                    })}
                </div>
            </>
        )}
      </div>
    </LiquidBackground>
  );
};