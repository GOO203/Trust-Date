import React, { useState, useMemo } from 'react';
import { CurrentUser, AppMode } from '../types';
import { Button } from '../components/Button';
import { BackButton } from '../components/BackButton';
import { Shield, Settings, Edit2, Share2, Power, Camera, Sparkles, Eye, Grid, CheckCircle, BarChart3, Heart, Moon, Sun, Plus } from 'lucide-react';
import { VerifiedBadge } from '../components/Badge';
import { LiquidBackground, LiquidHeader, LiquidCard, LiquidGlass, LiquidInput } from '../components/LiquidTheme';

interface ProfileViewProps {
  user: CurrentUser;
  onUpdateUser: (user: CurrentUser) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  onLogout: () => void;
  onBack: () => void;
}

type ProfileTab = 'EDIT' | 'PREVIEW' | 'SETTINGS';

export const ProfileView: React.FC<ProfileViewProps> = ({ user, onUpdateUser, isDarkMode, toggleTheme, onLogout, onBack }) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('EDIT');
  const [verifying, setVerifying] = useState(false);
  const [showCameraMock, setShowCameraMock] = useState(false);
  
  const [formData, setFormData] = useState({
    bio: user.bio,
    job: user.job,
    education: user.education
  });
  
  const [isSaving, setIsSaving] = useState(false);

  const completeness = useMemo(() => {
    let score = 0;
    const validPhotos = user.photos.filter(p => p !== null && p !== '').length;

    if (validPhotos >= 1) score += 10;
    score += 10; 
    if (validPhotos >= 2) score += 10;
    if (validPhotos >= 3) score += 10;
    if (user.bio && user.bio.length > 15) score += 10;
    if (user.job && user.job.length > 2) score += 10;
    if (user.education && user.education.length > 2) score += 10;
    if (user.interests.length >= 3) score += 10;
    if (user.isVerified) score += 20;

    return Math.min(score, 100);
  }, [user]);

  const handleVerify = () => {
    setShowCameraMock(true);
    setVerifying(true);
    setTimeout(() => {
      onUpdateUser({ ...user, isVerified: true });
      setVerifying(false);
      setShowCameraMock(false);
    }, 2500);
  };

  const handleSaveProfile = () => {
      setIsSaving(true);
      setTimeout(() => {
          onUpdateUser({
            ...user,
            bio: formData.bio,
            job: formData.job,
            education: formData.education
          });
          setIsSaving(false);
      }, 800);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (e.target.files && e.target.files[0]) {
        const reader = new FileReader();
        reader.onload = (ev) => {
            if (ev.target?.result) {
                const newPhotos = [...user.photos];
                for(let i = 0; i < index; i++) {
                    if (!newPhotos[i]) newPhotos[i] = ""; 
                }
                newPhotos[index] = ev.target!.result as string;
                onUpdateUser({ ...user, photos: newPhotos });
            }
        };
        reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleShare = () => {
    const shareData = {
        title: 'TrustDate Profile',
        text: `Check out ${user.name} on TrustDate!`,
        url: `https://trustdate.app/profile/${user.id}`,
    };
    if (navigator.share) {
        navigator.share(shareData).catch(() => alert("Copied: " + shareData.url));
    } else {
        alert("Copied: " + shareData.url);
    }
  };

  // PREVIEW MODE
  if (activeTab === 'PREVIEW') {
      return (
          <div className="h-full bg-black flex flex-col relative animate-fade-in-up">
             <div className="absolute top-4 left-4 z-20">
                 <BackButton 
                    onClick={() => setActiveTab('EDIT')} 
                    label="Edit" 
                    className="bg-black/40 backdrop-blur-xl rounded-full pr-4 pl-2 py-2 shadow-sm text-white border border-white/20"
                    dark
                 />
             </div>
             
             <div className="h-full relative overflow-hidden bg-gray-900">
                <div className="h-[70%] relative">
                    <img src={user.photos[0]} className="w-full h-full object-cover" alt="Me" />
                    <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-black/90 to-transparent flex items-end p-6">
                        <div className="mb-2">
                            <h1 className="text-4xl font-bold text-white flex items-center gap-2 tracking-tight">
                                {user.name}, {user.age} 
                                {user.isVerified && <VerifiedBadge />}
                            </h1>
                            <div className="text-white/80 text-lg mt-1 font-medium">{user.job}</div>
                        </div>
                    </div>
                </div>
                <div className="p-6 bg-gray-900 h-[30%]">
                    <div className="flex flex-wrap gap-2 mb-4">
                        {user.interests.map(i => (
                            <span key={i} className="px-3 py-1 bg-white/10 rounded-xl text-xs font-bold text-gray-300">{i}</span>
                        ))}
                    </div>
                    <p className="text-gray-300 leading-relaxed text-sm">{user.bio}</p>
                </div>
             </div>
          </div>
      );
  }

  // MAIN PROFILE
  return (
    <LiquidBackground className="flex flex-col">
      <LiquidHeader className="flex items-center justify-between">
          <div className="flex items-center gap-1">
             <BackButton onClick={onBack} label="Discover" />
             <h1 className="text-xl font-bold text-gray-900 dark:text-white ml-2">Profile</h1>
          </div>
          
          <div className="flex flex-col items-end gap-1">
              <div className={`flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-full backdrop-blur-md border ${
                  completeness === 100 
                    ? 'bg-violet-500/10 text-violet-600 dark:text-violet-300 border-violet-500/20' 
                    : 'bg-orange-500/10 text-orange-600 dark:text-orange-300 border-orange-500/20'
              }`}>
                  {completeness === 100 ? <Sparkles size={10} /> : <BarChart3 size={10} />}
                  {completeness}% COMPLETE
              </div>
              <div className="w-24 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ease-out rounded-full ${
                        completeness === 100 ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500' : 'bg-orange-400'
                    }`}
                    style={{ width: `${completeness}%` }} 
                  />
              </div>
          </div>
      </LiquidHeader>

      <div className="flex-1 overflow-y-auto pb-24">
          {/* Hero Section */}
          <div className="flex flex-col items-center pt-8 pb-8 px-4">
            <div className="relative group cursor-pointer animate-spring-up">
                <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-violet-500 to-fuchsia-500 shadow-neon">
                    <img src={user.photos[0]} className="w-full h-full object-cover rounded-full border-4 border-white dark:border-gray-900" alt="Profile" />
                </div>
                
                <label className="absolute bottom-1 right-1 bg-white dark:bg-gray-800 p-2.5 rounded-full shadow-lg border border-gray-100 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:text-violet-600 transition-colors cursor-pointer active:scale-90">
                    <Camera size={18} />
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handlePhotoUpload(e, 0)} />
                </label>
            </div>

            <h2 className="text-2xl font-bold mt-4 text-gray-900 dark:text-white flex items-center gap-2 tracking-tight">
                {user.name}, {user.age}
                {user.isVerified && <VerifiedBadge />}
            </h2>
            
            {/* Stats Row */}
            <div className="flex items-center justify-center gap-4 mt-6 w-full max-w-sm">
                {[
                    { icon: Heart, val: '124', label: 'Likes', color: 'rose' },
                    { icon: BarChart3, val: '85%', label: 'Activity', color: 'blue' },
                    { icon: Shield, val: 'Safe', label: 'Status', color: 'violet' }
                ].map((stat, i) => (
                    <LiquidGlass key={i} className="flex-1 flex flex-col items-center py-3 border-white/40">
                        <stat.icon className={`text-${stat.color}-500 mb-1`} size={20} />
                        <span className="font-bold text-gray-900 dark:text-white text-lg">{stat.val}</span>
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{stat.label}</span>
                    </LiquidGlass>
                ))}
            </div>

            <div className="flex gap-3 mt-6 w-full max-w-sm">
                <Button 
                    variant="secondary" 
                    fullWidth 
                    size="sm" 
                    className="rounded-2xl"
                    onClick={() => setActiveTab('PREVIEW')}
                >
                    <Eye size={16} className="mr-2" /> Preview
                </Button>
                <Button 
                    fullWidth 
                    size="sm" 
                    className="rounded-2xl"
                    onClick={handleSaveProfile}
                    isLoading={isSaving}
                >
                    {isSaving ? 'Saving' : 'Save Changes'}
                </Button>
            </div>
          </div>

          <div className="px-4 space-y-6">
              
              {/* Photo Grid */}
              <LiquidCard className="space-y-4">
                  <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 text-sm uppercase tracking-wide opacity-80">
                      <Grid size={16} /> My Photos
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                      {[0, 1, 2, 3, 4, 5].map((idx) => (
                          <label key={idx} className="aspect-[3/4] bg-gray-100 dark:bg-white/5 rounded-xl relative overflow-hidden group cursor-pointer border-2 border-transparent hover:border-violet-500 transition-all flex flex-col items-center justify-center shadow-inner">
                              <input type="file" className="hidden" accept="image/*" onChange={(e) => handlePhotoUpload(e, idx)} />
                              
                              {user.photos[idx] ? (
                                  <>
                                    <img src={user.photos[idx]} className="w-full h-full object-cover" alt="" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                                        <Edit2 className="text-white" size={20} />
                                    </div>
                                  </>
                              ) : (
                                  <div className="text-gray-300 dark:text-gray-600 group-hover:text-violet-500 transition-colors">
                                      <Plus size={24} />
                                  </div>
                              )}
                              {idx === 0 && <span className="absolute bottom-1 left-1 text-[8px] bg-violet-600 text-white px-1.5 py-0.5 rounded font-bold">MAIN</span>}
                          </label>
                      ))}
                  </div>
              </LiquidCard>

              {/* Bio & Details Editor */}
              <LiquidCard className="space-y-4">
                  <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 text-sm uppercase tracking-wide opacity-80">
                      <Edit2 size={16} /> Details
                  </h3>
                  
                  <div>
                      <textarea 
                          className="w-full bg-gray-50 dark:bg-white/5 rounded-2xl p-4 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500 border border-gray-100 dark:border-white/10 min-h-[100px] transition-all"
                          value={formData.bio}
                          onChange={(e) => setFormData({...formData, bio: e.target.value})}
                          placeholder="Write something about yourself..."
                      />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase ml-2 mb-1 block">Job Title</label>
                        <LiquidInput 
                            value={formData.job}
                            onChange={(e) => setFormData({...formData, job: e.target.value})}
                            className="!py-2 !text-sm !rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase ml-2 mb-1 block">School</label>
                         <LiquidInput 
                            value={formData.education}
                            onChange={(e) => setFormData({...formData, education: e.target.value})}
                            className="!py-2 !text-sm !rounded-xl"
                        />
                      </div>
                  </div>
              </LiquidCard>

              {/* App Settings */}
              <LiquidCard className="space-y-4">
                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 text-sm uppercase tracking-wide opacity-80">
                    <Settings size={16} /> App Settings
                </h3>
                
                {/* Dark Mode Toggle */}
                <LiquidGlass className="flex items-center justify-between p-3">
                     <div className="flex items-center gap-3">
                         <div className={`p-2 rounded-full ${isDarkMode ? 'bg-violet-500/20 text-violet-300' : 'bg-orange-100 text-orange-500'}`}>
                             {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
                         </div>
                         <span className="text-sm font-bold text-gray-800 dark:text-gray-200">
                             {isDarkMode ? 'Dark Mode' : 'Light Mode'}
                         </span>
                     </div>
                     <button 
                        onClick={toggleTheme}
                        className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 ${isDarkMode ? 'bg-violet-600' : 'bg-gray-300'} relative`}
                     >
                         <div className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${isDarkMode ? 'translate-x-5' : 'translate-x-0'}`} />
                     </button>
                </LiquidGlass>

                <div className="pt-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block ml-1">Active Mode</label>
                    <div className="grid grid-cols-3 gap-2">
                        {Object.values(AppMode).map(mode => (
                            <button 
                                key={mode}
                                onClick={() => onUpdateUser({...user, mode: mode})}
                                className={`py-2.5 rounded-xl text-xs font-bold transition-all border ${
                                    user.mode === mode 
                                    ? (mode === AppMode.Dating ? 'bg-rose-500 text-white border-rose-500 shadow-lg scale-105' : 
                                    mode === AppMode.BFF ? 'bg-purple-500 text-white border-purple-500 shadow-lg scale-105' : 
                                    'bg-blue-500 text-white border-blue-500 shadow-lg scale-105')
                                    : 'bg-transparent border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 hover:border-gray-300'
                                }`}
                            >
                                {mode}
                            </button>
                        ))}
                    </div>
                </div>
              </LiquidCard>
              
              {/* Discovery Settings */}
              <LiquidCard className="space-y-6">
                <h3 className="font-bold text-gray-900 dark:text-white text-sm uppercase tracking-wide opacity-80">Discovery</h3>
                
                <div>
                    <div className="flex justify-between text-sm mb-3">
                        <span className="text-gray-600 dark:text-gray-400 font-medium">Max Distance</span>
                        <span className="font-bold text-violet-600 dark:text-violet-300">{user.preferences.distanceMax}km</span>
                    </div>
                    <input 
                        type="range" 
                        className="w-full accent-violet-500 h-1.5 bg-gray-200 dark:bg-white/10 rounded-lg appearance-none cursor-pointer" 
                        min="1" max="100"
                        value={user.preferences.distanceMax} 
                        onChange={(e) => onUpdateUser({...user, preferences: {...user.preferences, distanceMax: parseInt(e.target.value)}})}
                    />
                </div>
                <div>
                     <div className="flex justify-between text-sm mb-3">
                        <span className="text-gray-600 dark:text-gray-400 font-medium">Age Range (Up to)</span>
                        <span className="font-bold text-violet-600 dark:text-violet-300">{user.preferences.ageRange[1]}</span>
                    </div>
                    <input 
                        type="range" 
                        className="w-full accent-violet-500 h-1.5 bg-gray-200 dark:bg-white/10 rounded-lg appearance-none cursor-pointer"
                        min="18" max="99"
                        value={user.preferences.ageRange[1]} 
                        onChange={(e) => onUpdateUser({...user, preferences: {...user.preferences, ageRange: [user.preferences.ageRange[0], parseInt(e.target.value)]}})}
                    />
                </div>
              </LiquidCard>

               {/* Verification Box */}
              <div className="bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-[32px] p-6 text-white shadow-neon relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-20">
                       <Shield size={80} />
                   </div>
                   <div className="relative z-10">
                       <h3 className="font-bold text-lg mb-1">Safety Badge</h3>
                       <p className="text-white/80 text-sm mb-4 max-w-[80%] leading-relaxed">
                           {user.isVerified ? "You are verified! This badge helps you get 3x more matches." : "Verify your profile to unlock the badge and build trust."}
                       </p>
                       {!user.isVerified ? (
                           <button 
                                onClick={handleVerify}
                                disabled={verifying}
                                className="bg-white text-violet-600 px-6 py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-gray-50 transition-colors active:scale-95"
                           >
                               {verifying ? 'Scanning...' : 'Verify Now'}
                           </button>
                       ) : (
                           <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-2 rounded-xl text-sm font-bold border border-white/30">
                               <CheckCircle size={16} /> ID Verified
                           </div>
                       )}
                   </div>
                   
                   {showCameraMock && (
                        <div className="absolute inset-0 bg-black/90 z-20 flex flex-col items-center justify-center p-4 animate-fade-in-up">
                            <Camera size={40} className="text-white mb-4 animate-pulse" />
                            <p className="text-white font-bold">Look at the camera...</p>
                        </div>
                   )}
              </div>

              {/* Account Actions */}
              <div className="pt-2 pb-8 space-y-3">
                   <LiquidGlass onClick={handleShare} className="flex justify-between p-4 items-center">
                       <span className="text-gray-600 dark:text-gray-300 font-medium">Share Profile</span>
                       <Share2 size={18} className="text-gray-400" />
                   </LiquidGlass>
                   <LiquidGlass onClick={onLogout} className="flex justify-between p-4 items-center !bg-red-500/5 hover:!bg-red-500/10 !border-red-500/20">
                       <span className="text-red-500 font-medium">Log Out</span>
                       <Power size={18} className="text-red-500" />
                   </LiquidGlass>
                   <div className="text-center mt-6 mb-4 opacity-50">
                       <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">TrustDate v2.0 Liquid • Built with Safety First</p>
                   </div>
              </div>
          </div>
      </div>
    </LiquidBackground>
  );
};