import React, { useState, useEffect } from 'react';
import { CurrentUser, UserProfile, Match, ViewState, Gender, AppMode } from './types';
import { Onboarding } from './views/Onboarding';
import { SwipeDeck } from './views/SwipeDeck';
import { Matches } from './views/Matches';
import { ChatScreen } from './views/ChatScreen';
import { ProfileView } from './views/ProfileView';
import { LoginScreen } from './views/LoginScreen';
import { LoginCallback } from './views/LoginCallback';
import { Navbar } from './components/Navbar';
import { Heart, ShieldCheck, Sparkles, Zap } from 'lucide-react';

// -----------------------------------------------------------------------------
// EXPANDED MOCK DATA (10 Profiles)
// -----------------------------------------------------------------------------
const MOCK_PROFILES: UserProfile[] = [
  {
    id: '1',
    name: 'Sarah',
    age: 24,
    gender: Gender.Female,
    photos: [
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
    ],
    bio: "Artist & coffee lover. Looking for someone to explore galleries with. Safety and kindness matter most to me. 🎨 ☕",
    job: 'Graphic Designer',
    education: 'Art Institute',
    interests: ['Art', 'Coffee', 'Museums', 'Design'],
    isVerified: true,
    location: 'Brooklyn',
    distance: 3,
    mode: AppMode.Dating
  },
  {
    id: '2',
    name: 'James',
    age: 27,
    gender: Gender.Male,
    photos: [
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
    ],
    bio: "Tech entrepreneur building sustainable solutions. Love hiking on weekends. Let's find the best burger in the city.",
    job: 'Software Engineer',
    education: 'MIT',
    interests: ['Tech', 'Hiking', 'Startups', 'Foodie'],
    isVerified: true,
    location: 'Manhattan',
    distance: 5,
    mode: AppMode.Dating
  },
  {
    id: '3',
    name: 'Alex',
    age: 25,
    gender: Gender.NonBinary,
    photos: ['https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'],
    bio: "Just looking for genuine connections. No games. Love photography and jazz.",
    job: 'Photographer',
    education: 'NYU',
    interests: ['Photography', 'Jazz', 'Vintage'],
    isVerified: true,
    location: 'Queens',
    distance: 8,
    mode: AppMode.BFF
  },
  {
    id: '4',
    name: 'Emily',
    age: 23,
    gender: Gender.Female,
    photos: ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'],
    bio: "Spontaneous adventurer. If you can make me laugh, we'll get along.",
    job: 'Marketing',
    education: 'UCLA',
    interests: ['Travel', 'Comedy', 'Beach'],
    isVerified: false,
    location: 'Los Angeles',
    distance: 12,
    mode: AppMode.Dating
  },
  {
    id: '5',
    name: 'Marcus',
    age: 30,
    gender: Gender.Male,
    photos: ['https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'],
    bio: "Looking for co-founders for a new startup in the AI space. Serious inquiries only.",
    job: 'Founder',
    education: 'YCombinator',
    interests: ['Coding', 'Business', 'Networking'],
    isVerified: true,
    location: 'San Francisco',
    distance: 10,
    mode: AppMode.Biz
  },
  {
    id: '6',
    name: 'Sophia',
    age: 28,
    gender: Gender.Female,
    photos: ['https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'],
    bio: "Yoga instructor and plant mom. Looking for a workout buddy or a hiking partner!",
    job: 'Yoga Instructor',
    education: 'Life University',
    interests: ['Yoga', 'Plants', 'Wellness', 'Hiking'],
    isVerified: true,
    location: 'Austin',
    distance: 4,
    mode: AppMode.BFF
  },
  {
    id: '7',
    name: 'Daniel',
    age: 26,
    gender: Gender.Male,
    photos: ['https://images.unsplash.com/photo-1480455624313-e29b44bbfde1?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'],
    bio: "Chef by day, gamer by night. I'll cook you the best pasta you've ever had.",
    job: 'Sous Chef',
    education: 'Culinary Arts',
    interests: ['Cooking', 'Gaming', 'Anime'],
    isVerified: true,
    location: 'Chicago',
    distance: 15,
    mode: AppMode.Dating
  },
  {
    id: '8',
    name: 'Priya',
    age: 25,
    gender: Gender.Female,
    photos: ['https://images.unsplash.com/photo-1517365830460-955ce3ccd263?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'],
    bio: "Medical student. I don't have much free time, but I'd love to spend it with someone kind.",
    job: 'Med Student',
    education: 'Johns Hopkins',
    interests: ['Medicine', 'Reading', 'Tea'],
    isVerified: true,
    location: 'Baltimore',
    distance: 2,
    mode: AppMode.Dating
  },
  {
    id: '9',
    name: 'Jordan',
    age: 29,
    gender: Gender.Other,
    photos: ['https://images.unsplash.com/photo-1531384441138-2736e62e0919?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'],
    bio: "Freelance writer. Digital nomad. Currently in town for a few months.",
    job: 'Writer',
    education: 'Columbia',
    interests: ['Writing', 'Travel', 'Philosophy'],
    isVerified: true,
    location: 'Remote',
    distance: 1,
    mode: AppMode.Biz
  },
  {
    id: '10',
    name: 'Lucas',
    age: 22,
    gender: Gender.Male,
    photos: ['https://images.unsplash.com/photo-1504257432389-52343af06ae3?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'],
    bio: "Musician. Let's jam or go to a concert. 🎸",
    job: 'Musician',
    education: 'Berklee',
    interests: ['Music', 'Concerts', 'Vinyl'],
    isVerified: false,
    location: 'Nashville',
    distance: 20,
    mode: AppMode.Dating
  }
];

const WelcomeScreen: React.FC<{ onStart: () => void }> = ({ onStart }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const slides = [
    {
      image: "https://images.unsplash.com/photo-1616091216791-a5360b5fc78a?q=80&w=1991&auto=format&fit=crop", // Couple holding hands / loving moment
      title: "Dating, refined.",
      subtitle: "Experience meaningful connections without the noise."
    },
    {
      image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80",
      title: "Safety first, always.",
      subtitle: "Verified profiles ensuring real people, real vibes."
    },
    {
      image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80",
      title: "Find your person.",
      subtitle: "Join the community where honesty meets romance."
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [slides.length]);

  return (
    <div className="h-full w-full relative bg-black flex flex-col justify-end overflow-hidden">
      {/* Background Slideshow */}
      {slides.map((slide, index) => (
        <div 
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}
        >
           <img 
              src={slide.image} 
              alt="Welcome" 
              className="w-full h-full object-cover animate-[subtleZoom_20s_infinite]"
           />
           {/* Professional Gradient Overlay */}
           <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-90" />
        </div>
      ))}

      {/* Content Container */}
      <div className="relative z-10 w-full px-8 pb-12 flex flex-col items-center text-center">
         
         {/* Logo Badge */}
         <div className="mb-auto mt-16 flex items-center gap-2 animate-in fade-in slide-in-from-top duration-700">
             <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 flex items-center justify-center">
                <ShieldCheck size={20} className="text-white" />
             </div>
             <span className="text-xl font-bold tracking-tight text-white/90">TrustDate</span>
         </div>

         {/* Text Carousel */}
         <div className="mb-10 min-h-[120px]">
             <h1 className="text-4xl font-bold text-white mb-4 leading-tight tracking-tight drop-shadow-lg transition-all duration-500 transform">
                 {slides[currentSlide].title}
             </h1>
             <p className="text-lg text-gray-300 font-medium leading-relaxed max-w-xs mx-auto transition-all duration-500">
                 {slides[currentSlide].subtitle}
             </p>
         </div>

         {/* Pagination Indicators */}
         <div className="flex gap-2 mb-8">
             {slides.map((_, idx) => (
                 <div 
                    key={idx} 
                    className={`h-1 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/30'}`} 
                 />
             ))}
         </div>

         {/* CTA Buttons */}
         <div className="w-full space-y-4 animate-in slide-in-from-bottom duration-700 delay-200">
            {/* GLOSSY LIQUID BUTTON */}
            <button 
                onClick={onStart}
                className="group relative w-full py-4 rounded-full overflow-hidden shadow-[0_0_30px_rgba(139,92,246,0.5)] active:scale-95 transition-all duration-300"
            >
                {/* Animated Liquid Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-violet-600 bg-[length:200%_auto] animate-[float_4s_linear_infinite]" />
                
                {/* Glass Gloss Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent opacity-100 border-t border-white/40 rounded-full" />
                
                {/* Content */}
                <div className="relative flex items-center justify-center gap-2 text-white font-bold text-lg tracking-wide drop-shadow-md">
                    Get Started
                    <Sparkles size={20} className="animate-pulse text-yellow-200" />
                </div>
            </button>

            <button 
                onClick={onStart} 
                className="w-full py-2 text-white/80 font-semibold text-sm hover:text-white transition-colors"
            >
                Already have an account? Sign In
            </button>
         </div>
      </div>

      <style>{`
        @keyframes subtleZoom {
            0% { transform: scale(1); }
            100% { transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
};

// Define App State Stages
type AppStage = 'welcome' | 'login' | 'oauth_callback' | 'onboarding' | 'main';

const App: React.FC = () => {
  const [appStage, setAppStage] = useState<AppStage>('welcome');
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [view, setView] = useState<ViewState>('swipe'); // View inside 'main'
  const [matches, setMatches] = useState<Match[]>([]);
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);
  const [matchNotification, setMatchNotification] = useState<UserProfile | null>(null);
  
  // Dark Mode State
  const [darkMode, setDarkMode] = useState(false);

  // Check for OAuth Callback on Mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('code') && (params.get('state') === 'apple_login' || params.get('state') === 'google_login')) {
        setAppStage('oauth_callback');
    }
  }, []);

  // Initialize with a pre-existing match for testing
  useEffect(() => {
    if (user && matches.length === 0) {
       // Add mock match after onboarding
       const mockMatch: Match = {
        id: 'mock-1',
        userId: 'mock-user-james',
        profile: MOCK_PROFILES[1], // James
        messages: [
            {
                id: 'm1',
                senderId: 'mock-user-james',
                content: "Hey! I saw you like hiking too. Where's your favorite spot?",
                timestamp: Date.now() - 100000,
                type: 'text',
                isSafe: true
            }
        ],
        timestamp: Date.now() - 100000
       };
       setMatches([mockMatch]);
    }
  }, [user]);

  const toggleTheme = () => setDarkMode(!darkMode);

  // Handle new match from SwipeDeck
  const handleMatch = (profile: UserProfile) => {
    if (matches.find(m => m.userId === profile.id)) return;

    const newMatch: Match = {
      id: Date.now().toString(),
      userId: profile.id,
      profile: profile,
      messages: [],
      timestamp: Date.now()
    };
    setMatches(prev => [newMatch, ...prev]);
    
    setMatchNotification(profile);
    setTimeout(() => setMatchNotification(null), 3000);
  };

  const renderContent = () => {
    switch(appStage) {
        case 'welcome':
            return <WelcomeScreen onStart={() => setAppStage('login')} />;
        
        case 'login':
            return (
                <LoginScreen 
                    onLoginSuccess={(u) => {
                         // If user came from OAuth, they might skip onboarding or not, logic depends on if 'u' is complete. 
                         // For now, always go to onboarding to complete profile.
                         setAppStage('onboarding'); 
                    }} 
                    onBack={() => setAppStage('welcome')}
                />
            );

        case 'oauth_callback':
            return (
                <LoginCallback 
                    onSuccess={(u) => {
                        // User from OAuth
                        setAppStage('onboarding');
                    }}
                    onError={() => setAppStage('login')}
                />
            );
        
        case 'onboarding':
            return (
                <Onboarding 
                    onComplete={(u) => { 
                        setUser(u); 
                        setAppStage('main'); 
                        setView('swipe'); 
                    }}
                    onBack={() => setAppStage('login')}
                />
            );

        case 'main':
            if (!user) return null; // Should not happen
            if (activeMatch) return <ChatScreen match={activeMatch} currentUser={user} onBack={() => setActiveMatch(null)} />;
            
            switch (view) {
              case 'swipe':
                return <SwipeDeck profiles={MOCK_PROFILES} currentUser={user} onMatch={handleMatch} />;
              case 'matches':
                return <Matches matches={matches} onSelectMatch={setActiveMatch} onBack={() => setView('swipe')} />;
              case 'profile':
                return <ProfileView user={user} onUpdateUser={setUser} isDarkMode={darkMode} toggleTheme={toggleTheme} onLogout={() => setAppStage('welcome')} onBack={() => setView('swipe')} />;
              default:
                return <SwipeDeck profiles={MOCK_PROFILES} currentUser={user} onMatch={handleMatch} />;
            }
    }
  };

  return (
    <div className={`h-screen w-screen flex justify-center overflow-hidden font-sans transition-colors duration-300 ${darkMode ? 'dark bg-gray-950' : 'bg-gray-100'}`}>
      <div className="w-full max-w-md h-full bg-white dark:bg-gray-900 flex flex-col relative shadow-2xl overflow-hidden text-gray-900 dark:text-white transition-colors duration-300">
        <main className="flex-1 relative overflow-hidden">
          {renderContent()}
        </main>
        
        {/* Match Overlay Notification */}
        {matchNotification && (
            <div className="absolute top-20 left-4 right-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white p-4 rounded-xl shadow-xl z-50 animate-in slide-in-from-top fade-in flex items-center gap-4">
                <div className="bg-white/20 p-2 rounded-full">
                    <Heart fill="white" />
                </div>
                <div>
                    <h4 className="font-bold text-lg">It's a Match!</h4>
                    <p className="text-sm opacity-90">You and {matchNotification.name} like each other.</p>
                </div>
            </div>
        )}

        {/* Show Navbar only in Main stage and not in chat */}
        {appStage === 'main' && user && !activeMatch && (
          <Navbar 
            currentView={view} 
            onChangeView={setView} 
            unreadCount={matches.filter(m => m.messages.length === 0).length} 
          />
        )}
      </div>
    </div>
  );
};

export default App;