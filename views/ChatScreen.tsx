import React, { useState, useEffect, useRef } from 'react';
import { Match, Message, CurrentUser, Gender } from '../types';
import { geminiService } from '../services/geminiService';
import { Send, Image as ImageIcon, Mic, ShieldAlert, Sparkles, Eye, Lock, MoreVertical } from 'lucide-react';
import { Button } from '../components/Button';
import { BackButton } from '../components/BackButton';
import { LiquidBackground, LiquidHeader, LiquidInput } from '../components/LiquidTheme';

interface ChatScreenProps {
  match: Match;
  currentUser: CurrentUser;
  onBack: () => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ match, currentUser, onBack }) => {
  const [messages, setMessages] = useState<Message[]>(match.messages);
  const [input, setInput] = useState('');
  const [icebreaker, setIcebreaker] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showReportMenu, setShowReportMenu] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (messages.length === 0) {
      setIsGenerating(true);
      geminiService.generateIcebreaker(currentUser.interests, match.profile)
        .then((text) => setIcebreaker(text))
        .finally(() => setIsGenerating(false));
    }
  }, [currentUser.interests, match.profile, messages.length]);

  const sendMessage = async (content: string, type: 'text' | 'image' | 'voice' = 'text') => {
    let isSafe = true;
    if (type === 'text') {
         isSafe = await geminiService.checkMessageSafety(content);
    }

    const newMsg: Message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      content: content,
      timestamp: Date.now(),
      type: type,
      isSafe: isSafe,
      isBlurred: !isSafe || type === 'image'
    };
    
    setMessages(prev => [...prev, newMsg]);
    setInput('');

    if (!isSafe && type === 'text') {
       alert("Your message was flagged by our Safety AI. It has been blurred for the recipient.");
    }

    if (isSafe) {
        setTimeout(() => {
            const reply: Message = {
                id: (Date.now() + 1).toString(),
                senderId: match.userId,
                content: type === 'image' ? "Nice photo!" : "Hey! Thanks for the message :)",
                timestamp: Date.now(),
                type: 'text',
                isSafe: true
            };
            setMessages(prev => [...prev, reply]);
        }, 2000);
    }
  };

  const handleSendText = () => {
    if (!input.trim()) return;
    sendMessage(input, 'text');
  };

  const handleSendPhoto = () => {
      sendMessage("Sent a photo", 'image');
  };

  const handleSendVoice = () => {
      sendMessage("Voice Note (0:15)", 'voice');
  };

  const useIcebreaker = () => {
    if (icebreaker) setInput(icebreaker);
  };

  const handleReport = (reason: string) => {
    alert(`Reported user for: ${reason}. They have been blocked.`);
    onBack();
  };

  const canSendMessage = () => {
    if (messages.length > 0) return { allowed: true, reason: '' };
    if (currentUser.preferences.messagingMode === 'open') return { allowed: true, reason: '' };

    const isUserFemale = currentUser.gender === Gender.Female;
    const isMatchFemale = match.profile.gender === Gender.Female;

    if (isUserFemale) return { allowed: true, reason: '' };
    if (!isUserFemale && !isMatchFemale) return { allowed: true, reason: '' };

    if (!isUserFemale && isMatchFemale) {
        return { allowed: false, reason: "She speaks first! Wait for her message." };
    }

    return { allowed: true, reason: '' };
  };

  const permission = canSendMessage();

  return (
    <LiquidBackground className="flex flex-col">
      {/* Header */}
      <LiquidHeader className="flex items-center gap-3 shadow-sm">
        <div className="mr-1">
            <BackButton onClick={onBack} label="Matches" />
        </div>
        
        <img 
            src={match.profile.photos[0]} 
            className="w-10 h-10 rounded-full object-cover border border-white/50 shadow-sm" 
            alt="avatar" 
        />
        <div className="flex-1">
            <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight">{match.profile.name}</h3>
            <span className="text-[10px] font-bold text-violet-600 dark:text-violet-300 flex items-center gap-1 uppercase tracking-wide">
               {match.profile.isVerified && <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 px-1.5 rounded-[4px]">VERIFIED</span>}
               Online
            </span>
        </div>
        <button 
            className="w-8 h-8 flex items-center justify-center bg-gray-100 dark:bg-white/10 rounded-full text-gray-500 hover:text-red-500 transition-colors" 
            onClick={() => setShowReportMenu(!showReportMenu)}
        >
            <ShieldAlert size={16} />
        </button>

        {showReportMenu && (
            <div className="absolute top-16 right-4 bg-white/90 dark:bg-black/90 backdrop-blur-xl shadow-glass rounded-2xl border border-white/20 p-2 flex flex-col w-52 z-50 animate-spring-up">
                <span className="text-[10px] font-bold text-gray-400 px-3 py-2 uppercase tracking-wider">Safety Tools</span>
                {['Harassment', 'Fake Profile', 'Spam'].map(reason => (
                    <button key={reason} onClick={() => handleReport(reason)} className="text-left px-3 py-2.5 text-sm hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 rounded-xl transition-colors font-medium">
                        Report {reason}
                    </button>
                ))}
                <div className="h-px bg-gray-200 dark:bg-gray-700 my-1" />
                <button onClick={() => handleReport('Blocked')} className="text-left px-3 py-2.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-white rounded-xl transition-colors font-medium">Block User</button>
            </div>
        )}
      </LiquidHeader>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-safe">
        {messages.length === 0 && (
            <div className="text-center mt-12 animate-fade-in-up">
                <div className="w-20 h-20 bg-white/40 dark:bg-white/10 backdrop-blur rounded-[30px] flex items-center justify-center mx-auto mb-4 shadow-glass">
                    <Sparkles className="text-violet-500" size={32}/>
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 font-medium">Start the conversation securely.</p>
                
                {permission.allowed && icebreaker && (
                    <button 
                        onClick={useIcebreaker}
                        disabled={isGenerating}
                        className="bg-white/80 dark:bg-white/10 backdrop-blur border border-violet-200 dark:border-white/10 text-violet-700 dark:text-violet-300 px-6 py-3 rounded-2xl text-sm shadow-sm hover:scale-105 active:scale-95 transition-all mx-auto block max-w-xs"
                    >
                        {isGenerating ? "AI thinking..." : `💡 Say: "${icebreaker}"`}
                    </button>
                )}
                
                {!permission.allowed && (
                    <div className="bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 px-5 py-3 rounded-2xl text-sm inline-flex items-center gap-2 border border-rose-100 dark:border-rose-900">
                        <Lock size={16} />
                        {permission.reason}
                    </div>
                )}
            </div>
        )}

        {messages.map((msg) => {
            const isMe = msg.senderId === currentUser.id;
            const [blurred, setBlurred] = useState(msg.isBlurred);

            return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
                    <div className={`max-w-[75%] p-3.5 relative overflow-hidden shadow-sm backdrop-blur-md ${
                        isMe 
                        ? 'bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white rounded-[20px] rounded-br-none' 
                        : 'bg-white/80 dark:bg-white/10 text-gray-800 dark:text-gray-100 border border-white/50 dark:border-white/10 rounded-[20px] rounded-bl-none'
                    }`}>
                        
                        {blurred ? (
                             <div className="flex flex-col items-center gap-2 min-w-[140px] py-2">
                                <span className="text-xs font-bold opacity-90 flex items-center gap-1.5">
                                    <ShieldAlert size={14}/> Sensitive
                                </span>
                                <button 
                                    onClick={() => setBlurred(false)}
                                    className="text-[10px] font-bold bg-black/20 px-3 py-1.5 rounded-full hover:bg-black/30 transition-colors flex items-center gap-1"
                                >
                                    <Eye size={10} /> TAP TO VIEW
                                </button>
                             </div>
                        ) : (
                            <>
                                {msg.type === 'text' && <p className="leading-relaxed text-[15px]">{msg.content}</p>}
                                {msg.type === 'image' && (
                                    <div className="w-56 h-56 bg-gray-200 dark:bg-white/5 rounded-xl flex items-center justify-center text-gray-400 overflow-hidden">
                                        <ImageIcon size={32} />
                                    </div>
                                )}
                                {msg.type === 'voice' && (
                                    <div className="flex items-center gap-3 px-1">
                                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                                            <Mic size={14} />
                                        </div>
                                        <div className="flex gap-0.5 items-end h-4">
                                            {[3,6,2,5,3,7,4,2,5,3].map((h,i) => (
                                                <div key={i} className="w-1 bg-current rounded-full" style={{height: `${h*2}px`}} />
                                            ))}
                                        </div>
                                        <span className="text-[10px] font-mono opacity-80">0:15</span>
                                    </div>
                                )}
                            </>
                        )}
                        
                        <span className={`text-[9px] mt-1.5 block text-right font-medium opacity-60`}>
                            {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                    </div>
                </div>
            );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-white/80 dark:bg-black/80 backdrop-blur-xl border-t border-white/20 flex items-center gap-2 pb-safe">
         <button 
            className="w-10 h-10 flex items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors"
            onClick={handleSendPhoto}
            disabled={!permission.allowed}
         >
            <ImageIcon size={22} />
         </button>
         <button 
            className="w-10 h-10 flex items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors"
            onClick={handleSendVoice}
            disabled={!permission.allowed}
         >
            <Mic size={22} />
         </button>
         <input 
            type="text" 
            className="flex-1 bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white rounded-full px-5 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all placeholder-gray-400 font-medium"
            placeholder={permission.allowed ? "Message..." : "Wait for reply..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && permission.allowed && handleSendText()}
            disabled={!permission.allowed}
         />
         <Button 
            size="sm" 
            className="rounded-full w-12 h-12 p-0 flex items-center justify-center shadow-lg active:scale-95"
            onClick={handleSendText}
            disabled={!input.trim() || !permission.allowed}
         >
             <Send size={20} className="ml-0.5" />
         </Button>
      </div>
    </LiquidBackground>
  );
};