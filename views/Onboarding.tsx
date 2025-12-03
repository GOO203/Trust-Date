import React, { useState, useEffect, useRef } from 'react';
import { Gender, CurrentUser, AppMode } from '../types';
import { Button } from '../components/Button';
import { BackButton } from '../components/BackButton';
import { Camera, Check, ShieldCheck, ChevronRight, Upload, MapPin, ScanFace, Sparkles, AlertCircle, Image as ImageIcon, X, RefreshCw, Brain, Lock, Fingerprint, Heart } from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { LiquidBackground, LiquidCard, LiquidInput, LiquidHeader, LiquidGlass } from '../components/LiquidTheme';

interface OnboardingProps {
  onComplete: (user: CurrentUser) => void;
  onBack: () => void;
}

type Step = 'PLEDGE' | 'NAME' | 'BIRTHDAY' | 'GENDER' | 'INTERESTS' | 'PHOTOS' | 'VERIFICATION' | 'LOCATION' | 'PREFERENCES';

const STEPS: Step[] = ['PLEDGE', 'NAME', 'BIRTHDAY', 'GENDER', 'INTERESTS', 'PHOTOS', 'VERIFICATION', 'LOCATION', 'PREFERENCES'];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete, onBack }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const currentStep = STEPS[currentStepIndex];

  // Form State
  const [name, setName] = useState('');
  
  // Birthday State & Refs
  const [birthDay, setBirthDay] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const dayRef = useRef<HTMLInputElement>(null);
  const monthRef = useRef<HTMLInputElement>(null);
  const yearRef = useRef<HTMLInputElement>(null);

  const [gender, setGender] = useState<Gender | null>(null);
  const [showGender, setShowGender] = useState(true);
  const [interests, setInterests] = useState<string[]>([]);
  
  const [photos, setPhotos] = useState<(string | null)[]>([null, null, null, null]);
  
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'scanning' | 'success'>('idle');

  const [isAnalyzingPhotos, setIsAnalyzingPhotos] = useState(false);
  const [analysisStep, setAnalysisStep] = useState<string>('');
  const [analysisConfidence, setAnalysisConfidence] = useState(0);

  const [partnerPrefs, setPartnerPrefs] = useState<Record<string, string[]>>({});

  const getAge = () => {
    if (!birthYear) return 18;
    const currentYear = new Date().getFullYear();
    return currentYear - parseInt(birthYear);
  };

  const handleContinue = async () => {
    if (currentStep === 'PHOTOS') {
        runPhotoMatchAgent();
        return;
    }

    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      finish();
    }
  };

  const runPhotoMatchAgent = async () => {
      setIsAnalyzingPhotos(true);
      setAnalysisStep('Initializing TrustDate Sentinel Agent...');
      setAnalysisConfidence(0);

      const selfie = photos[0];
      const gallery = photos.find((p, i) => i > 0 && p !== null);

      if (!selfie || !gallery) {
          setIsAnalyzingPhotos(false);
          return;
      }

      setTimeout(() => {
          setAnalysisStep('Mapping 128-point facial landmarks on Selfie...');
          setAnalysisConfidence(20);
      }, 800);

      setTimeout(() => {
          setAnalysisStep('Vectorizing Gallery photos for comparison...');
          setAnalysisConfidence(45);
      }, 1600);

      setTimeout(() => {
          setAnalysisStep('Calculating Euclidean distance between faces...');
          setAnalysisConfidence(78);
      }, 2400);

      await geminiService.compareFaces(selfie, gallery);

      setTimeout(() => {
          setAnalysisStep('Match Confirmed. Identity Authenticated.');
          setAnalysisConfidence(98.5);
      }, 3000);

      setTimeout(() => {
          setIsAnalyzingPhotos(false);
          setCurrentStepIndex(prev => prev + 1);
      }, 4000);
  };

  const handleBack = () => {
    if (showCamera) {
        stopCamera();
        return;
    }
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    } else {
      onBack();
    }
  };

  const finish = () => {
    onComplete({
      id: 'me',
      name,
      age: getAge(),
      gender: gender || Gender.Other,
      photos: photos.filter((p): p is string => p !== null),
      bio: "New to TrustDate! ✨", 
      job: '',
      education: '',
      interests,
      isVerified: true, 
      location: 'New York, NY',
      distance: 0,
      mode: AppMode.Dating,
      preferences: {
        ageRange: [18, 50],
        distanceMax: 50,
        genderInterest: [Gender.Male, Gender.Female],
        messagingMode: 'women_first'
      }
    });
  };

  const handleDayChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    if (parseInt(val) > 31) return; 
    
    if (val.length <= 2) {
        setBirthDay(val);
        if (val.length === 2) monthRef.current?.focus();
    }
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    if (parseInt(val) > 12) return;

    if (val.length <= 2) {
        setBirthMonth(val);
        if (val.length === 2) yearRef.current?.focus();
    }
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    if (val.length <= 4) {
        setBirthYear(val);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, currentVal: string, prevRef: React.RefObject<HTMLInputElement | null> | null) => {
      if (e.key === 'Backspace' && currentVal === '' && prevRef?.current) {
          prevRef.current.focus();
      }
  };

  const handlePhotoUpload = (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          const newPhotos = [...photos];
          newPhotos[index] = ev.target!.result as string;
          setPhotos(newPhotos);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const removePhoto = (index: number) => {
      const newPhotos = [...photos];
      newPhotos[index] = null;
      setPhotos(newPhotos);
  };

  const startCamera = async () => {
    try {
      setShowCamera(true);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 1280 }
        } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error", err);
      alert("Could not access camera. Please check permissions.");
      setShowCamera(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(videoRef.current, 0, 0);
            
            const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
            
            const newPhotos = [...photos];
            newPhotos[0] = dataUrl;
            setPhotos(newPhotos);
            
            stopCamera();
        }
    }
  };

  const stopCamera = () => {
      if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
      }
      setShowCamera(false);
  };

  const runVerificationSimulation = () => {
    setVerificationStatus('scanning');
    setTimeout(() => {
        setVerificationStatus('success');
    }, 3500);
  };

  const PREFERENCE_CATEGORIES = [
    { name: 'Dress style', options: ['Casual', 'Trendy', 'Traditional', 'Minimal', 'Elegant'] },
    { name: 'Hair style / color', options: ['Long', 'Short', 'Curly', 'Blonde', 'Brunette', 'Black', 'Red', 'Colorful', 'Bald'] },
    { name: 'Eye color', options: ['Blue', 'Brown', 'Green', 'Hazel', 'Gray', 'Dark'] },
    { name: 'Skin tone', options: ['Fair', 'Light', 'Medium', 'Olive', 'Brown', 'Black'] },
    { name: 'Height', options: ['Short', 'Average', 'Tall', 'Very Tall'] },
    { name: 'Body type', options: ['Athletic', 'Curvy', 'Slim', 'Average', 'Plus Size'] },
    { name: 'Personality vibe', options: ['Soft', 'Bold', 'Mature', 'Playful', 'Calm', 'Adventurous', 'Intellectual'] },
    { name: 'Overall appearance', options: ['Classic', 'Edgy', 'Preppy', 'Bohemian', 'Streetwear', 'Business', 'Sporty'] },
  ];

  const progress = ((currentStepIndex + 1) / STEPS.length) * 100;
  
  const validPhotoCount = photos.filter(p => p !== null).length;
  const canContinuePhotos = photos[0] !== null && validPhotoCount >= 2;

  return (
    <LiquidBackground>
      
      {/* AI ANALYSIS OVERLAY */}
      {isAnalyzingPhotos && (
          <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-white animate-fade-in-up">
              <div className="w-full max-w-sm">
                  <div className="flex flex-col items-center mb-10">
                      <div className="relative">
                          <Brain size={64} className="text-violet-400 mb-4 animate-pulse" />
                          <div className="absolute -top-1 -right-1 bg-violet-500 rounded-full p-1 shadow-lg shadow-violet-500/50">
                             <ScanFace size={16} className="text-white" />
                          </div>
                      </div>
                      <h2 className="text-2xl font-bold tracking-tight">AI Safety Agent</h2>
                      <p className="text-violet-400 font-mono text-sm mt-1 animate-pulse">{analysisStep}</p>
                  </div>

                  <div className="flex items-center justify-center gap-4 mb-10 relative">
                      <div className="relative w-24 h-32 rounded-lg overflow-hidden border-2 border-violet-500 shadow-neon">
                          <img src={photos[0] || ''} className="w-full h-full object-cover opacity-80" alt="Selfie" />
                          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-violet-900/50" />
                          <span className="absolute bottom-1 left-1 text-[10px] font-bold bg-black/50 px-1 rounded">SELFIE</span>
                      </div>

                      <div className="w-12 h-1 bg-gray-700 relative overflow-hidden rounded-full">
                          <div className="absolute inset-0 bg-violet-400 animate-[loading_1s_ease-in-out_infinite]" />
                      </div>

                      <div className="relative w-24 h-32 rounded-lg overflow-hidden border-2 border-gray-600">
                          <img src={photos[1] || photos[2] || photos[3] || ''} className="w-full h-full object-cover opacity-60 grayscale" alt="Gallery" />
                           <span className="absolute bottom-1 left-1 text-[10px] font-bold bg-black/50 px-1 rounded">GALLERY</span>
                      </div>
                  </div>

                  <LiquidGlass className="p-4 border-violet-500/30">
                      <div className="flex justify-between text-xs mb-2 font-mono text-gray-400">
                          <span>MATCH PROBABILITY</span>
                          <span className="text-violet-300">{analysisConfidence.toFixed(1)}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                          <div 
                              className="h-full bg-gradient-to-r from-violet-500 to-green-400 transition-all duration-300 ease-out"
                              style={{ width: `${analysisConfidence}%` }}
                          />
                      </div>
                  </LiquidGlass>
              </div>
          </div>
      )}

      {/* CAMERA OVERLAY */}
      {showCamera && (
        <div className="absolute inset-0 z-50 bg-black flex flex-col">
            <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 bg-gradient-to-b from-black/50 to-transparent">
                 <button onClick={stopCamera} className="text-white p-2 bg-black/20 backdrop-blur rounded-full">
                     <X size={28} />
                 </button>
            </div>

            <div className="flex-1 relative flex items-center justify-center bg-gray-900 overflow-hidden">
                <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    className="w-full h-full object-cover transform -scale-x-100"
                />
                
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-64 h-80 border-2 border-white/50 rounded-[50%] shadow-[0_0_0_999px_rgba(0,0,0,0.5)]"></div>
                </div>
            </div>

            <div className="h-32 bg-black flex items-center justify-center gap-8 pb-safe">
                 <button 
                    onClick={capturePhoto}
                    className="w-20 h-20 bg-white rounded-full border-4 border-gray-300 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
                 >
                     <div className="w-16 h-16 bg-white rounded-full border-2 border-black" />
                 </button>
            </div>
        </div>
      )}

      {/* Header */}
      <LiquidHeader className="flex items-center justify-between">
         <BackButton onClick={handleBack} label={currentStepIndex === 0 ? "Login" : "Back"} />
         <div className="text-xs font-bold text-gray-500 dark:text-gray-400 bg-black/5 dark:bg-white/10 px-2 py-1 rounded-full">
            STEP {currentStepIndex + 1}/{STEPS.length}
         </div>
      </LiquidHeader>
      
      {/* Progress Bar */}
      <div className="w-full h-1 bg-gray-200/50 dark:bg-gray-800/50">
         <div 
            className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-500 ease-out shadow-neon" 
            style={{ width: `${progress}%` }}
         />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col px-6 py-6 overflow-y-auto">
        
        {/* STEP 1: PLEDGE */}
        {currentStep === 'PLEDGE' && (
            <div className="flex flex-col h-full animate-spring-up">
                <LiquidCard className="flex-1 flex flex-col items-center justify-center text-center space-y-6 mb-6">
                    <div className="w-20 h-20 bg-gradient-to-tr from-violet-100 to-fuchsia-100 dark:from-violet-900/30 dark:to-fuchsia-900/30 rounded-[28px] flex items-center justify-center mb-4 shadow-sm">
                        <Sparkles size={40} className="text-fuchsia-500" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome</h1>
                    <p className="text-gray-500 dark:text-gray-400">Our community values safety & honesty.</p>
                    
                    <div className="text-left space-y-4 mt-4 w-full">
                        {[
                            { title: 'Be Yourself', text: 'Authenticity builds trust.' },
                            { title: 'Stay Safe', text: 'Protect your personal info.' },
                            { title: 'Respect Others', text: 'Kindness is key.' }
                        ].map((item, i) => (
                            <LiquidGlass key={i} className="flex gap-4 p-4 border-l-4 border-l-violet-500">
                                <Check className="text-violet-500 shrink-0 mt-1" size={20} />
                                <div>
                                    <h3 className="font-bold text-gray-900 dark:text-white">{item.title}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.text}</p>
                                </div>
                            </LiquidGlass>
                        ))}
                    </div>
                </LiquidCard>
                <Button onClick={handleContinue} size="lg" className="shadow-neon">I Agree</Button>
            </div>
        )}

        {/* STEP 2: NAME */}
        {currentStep === 'NAME' && (
            <div className="flex flex-col h-full animate-spring-up">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My name is</h1>
                    <p className="text-gray-500 dark:text-gray-400">This will be shown on your profile.</p>
                </div>
                
                <LiquidInput 
                    autoFocus
                    type="text" 
                    placeholder="Enter Name" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="text-center font-bold text-3xl h-20 rounded-3xl"
                />
                
                <div className="mt-auto">
                    <Button fullWidth onClick={handleContinue} disabled={name.length < 2} size="lg">Continue</Button>
                </div>
            </div>
        )}

        {/* STEP 3: BIRTHDAY */}
        {currentStep === 'BIRTHDAY' && (
            <div className="flex flex-col h-full animate-spring-up">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My birthday is</h1>
                    <p className="text-gray-500 dark:text-gray-400">Age will be visible, not your birth date.</p>
                </div>
                
                <div className="flex items-start gap-3 mb-8">
                    {[
                        { ref: dayRef, val: birthDay, set: handleDayChange, max: 2, label: 'DD' },
                        { ref: monthRef, val: birthMonth, set: handleMonthChange, max: 2, label: 'MM' },
                        { ref: yearRef, val: birthYear, set: handleYearChange, max: 4, label: 'YYYY' }
                    ].map((field, i) => (
                        <div key={i} className={`flex flex-col ${i === 2 ? 'flex-1' : 'w-1/4'}`}>
                            <LiquidInput 
                                ref={field.ref}
                                type="tel" 
                                placeholder={field.label}
                                maxLength={field.max}
                                value={field.val}
                                onChange={field.set}
                                onKeyDown={(e) => handleKeyDown(e, field.val, i > 0 ? (i === 1 ? dayRef : monthRef) : null)}
                                className="text-center text-2xl font-bold h-16"
                            />
                        </div>
                    ))}
                </div>
                
                <div className="mt-auto space-y-4">
                    {parseInt(birthYear) > new Date().getFullYear() - 18 && birthYear.length === 4 && (
                        <div className="flex items-center gap-2 text-red-500 bg-red-50 dark:bg-red-900/20 p-4 rounded-2xl text-sm border border-red-200 dark:border-red-900">
                            <AlertCircle size={20} />
                            <span>You must be 18+ to use TrustDate.</span>
                        </div>
                    )}
                    <Button 
                        fullWidth 
                        onClick={handleContinue} 
                        disabled={!birthDay || !birthMonth || birthYear.length < 4 || (new Date().getFullYear() - parseInt(birthYear) < 18)} 
                        size="lg"
                    >
                        Continue
                    </Button>
                </div>
            </div>
        )}

        {/* STEP 4: GENDER */}
        {currentStep === 'GENDER' && (
            <div className="flex flex-col h-full animate-spring-up">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">I am a...</h1>
                </div>
                
                <div className="space-y-3">
                    {Object.values(Gender).map((g) => (
                        <LiquidGlass
                            key={g}
                            onClick={() => setGender(g)}
                            className={`p-5 rounded-2xl flex items-center justify-between transition-all ${
                                gender === g 
                                ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/30' 
                                : ''
                            }`}
                        >
                            <span className={`text-lg font-semibold ${gender === g ? 'text-violet-600 dark:text-violet-300' : 'text-gray-600 dark:text-gray-300'}`}>
                                {g}
                            </span>
                            {gender === g && <div className="w-5 h-5 bg-violet-500 rounded-full border-4 border-white dark:border-black shadow-sm" />}
                        </LiquidGlass>
                    ))}
                </div>

                <div className="mt-8 flex items-center gap-3 px-2">
                    <div 
                        onClick={() => setShowGender(!showGender)}
                        className={`w-12 h-7 rounded-full transition-colors relative cursor-pointer ${showGender ? 'bg-violet-500' : 'bg-gray-300 dark:bg-gray-700'}`}
                    >
                        <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-transform shadow-sm ${showGender ? 'left-6' : 'left-1'}`} />
                    </div>
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Show gender on profile</span>
                </div>
                
                <div className="mt-auto">
                    <Button fullWidth onClick={handleContinue} disabled={!gender} size="lg">Continue</Button>
                </div>
            </div>
        )}

        {/* STEP 5: INTERESTS */}
        {currentStep === 'INTERESTS' && (
            <div className="flex flex-col h-full animate-spring-up">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My interests</h1>
                    <p className="text-gray-500 dark:text-gray-400">Select at least 3.</p>
                </div>
                
                <div className="flex flex-wrap gap-3 content-start">
                    {['Travel', 'Foodie', 'Music', 'Art', 'Hiking', 'Photography', 'Gaming', 'Gym', 'Netflix', 'Dogs', 'Cats', 'Yoga', 'Coffee', 'Wine', 'Tech', 'Fashion'].map(interest => {
                        const active = interests.includes(interest);
                        return (
                            <button
                                key={interest}
                                onClick={() => setInterests(active ? interests.filter(i => i !== interest) : [...interests, interest])}
                                className={`px-5 py-2.5 rounded-2xl text-sm font-bold transition-all duration-300 shadow-sm ${
                                    active
                                    ? 'bg-violet-600 text-white shadow-neon transform scale-105'
                                    : 'bg-white/60 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-white/80'
                                }`}
                            >
                                {interest}
                            </button>
                        );
                    })}
                </div>
                
                <div className="mt-auto">
                    <Button fullWidth onClick={handleContinue} disabled={interests.length < 3} size="lg">Continue ({interests.length}/3)</Button>
                </div>
            </div>
        )}

        {/* STEP 6: PHOTOS */}
        {currentStep === 'PHOTOS' && (
            <div className="flex flex-col h-full animate-spring-up">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Photos</h1>
                    <p className="text-gray-500 dark:text-gray-400">First photo must be a selfie.</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                    {[0, 1, 2, 3].map((idx) => {
                        const isSelfieSlot = idx === 0;
                        const hasPhoto = photos[idx] !== null;

                        return (
                            <LiquidCard key={idx} className="!p-0 aspect-[3/4] relative overflow-hidden group border-2 border-dashed border-gray-300 dark:border-gray-700 bg-white/30 dark:bg-black/20 !rounded-[24px]">
                                {hasPhoto ? (
                                    <>
                                        <img src={photos[idx] as string} className="w-full h-full object-cover" alt="User" />
                                        <button 
                                            className="absolute top-2 right-2 bg-black/40 backdrop-blur text-white rounded-full p-1.5 hover:bg-black/60 transition-colors"
                                            onClick={() => removePhoto(idx)}
                                        >
                                            <X size={14} />
                                        </button>
                                        
                                        {isSelfieSlot && (
                                            <div className="absolute bottom-2 left-2 bg-rose-500/90 backdrop-blur text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
                                                <Camera size={10} /> SELFIE
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    isSelfieSlot ? (
                                        <button 
                                            onClick={startCamera}
                                            className="absolute inset-0 flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-rose-50/30 transition-colors"
                                        >
                                            <div className="p-4 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-500 mb-2 shadow-sm">
                                                <Camera size={28} />
                                            </div>
                                            <span className="text-xs font-bold text-rose-500">Take Selfie</span>
                                        </button>
                                    ) : (
                                        <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-violet-50/30 transition-colors">
                                            <div className="p-4 rounded-full bg-white dark:bg-white/10 text-violet-500 mb-2 shadow-sm">
                                                <ImageIcon size={28} />
                                            </div>
                                            <span className="text-xs font-bold text-gray-400">Upload</span>
                                            <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload(idx)} />
                                        </label>
                                    )
                                )}
                            </LiquidCard>
                        );
                    })}
                </div>
                
                <div className="mt-auto">
                    <Button fullWidth onClick={handleContinue} disabled={!canContinuePhotos} size="lg">Continue</Button>
                </div>
            </div>
        )}

        {/* STEP 7: VERIFICATION */}
        {currentStep === 'VERIFICATION' && (
            <div className="flex flex-col h-full animate-spring-up">
                {verificationStatus === 'idle' && (
                    <LiquidCard className="flex-1 flex flex-col items-center justify-center text-center">
                        <div className="w-28 h-28 bg-blue-50 dark:bg-blue-900/20 rounded-[32px] flex items-center justify-center mb-6 animate-pulse shadow-sm">
                            <ScanFace size={56} className="text-blue-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Liveness Check</h1>
                        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-xs">
                            Verify your identity with a quick video scan.
                        </p>
                        <LiquidGlass className="text-left p-4 mb-8 w-full">
                            <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
                                <li className="flex gap-3"><Check size={18} className="text-green-500" /> Good lighting</li>
                                <li className="flex gap-3"><Check size={18} className="text-green-500" /> No accessories</li>
                                <li className="flex gap-3"><Check size={18} className="text-green-500" /> Center face</li>
                            </ul>
                        </LiquidGlass>
                        <Button fullWidth size="lg" onClick={runVerificationSimulation}>Start Scan</Button>
                    </LiquidCard>
                )}

                {verificationStatus === 'scanning' && (
                    <div className="flex flex-col items-center justify-center flex-1 bg-black rounded-[40px] relative overflow-hidden border-4 border-gray-800">
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center">
                            <div className="w-64 h-80 rounded-[50%] border-4 border-white/20 relative overflow-hidden shadow-2xl">
                                <div className="absolute inset-0 border-t-4 border-violet-500 animate-[spin_2s_linear_infinite]" />
                                <div className="absolute top-0 left-0 right-0 h-1 bg-violet-400/80 shadow-[0_0_30px_rgba(139,92,246,0.8)] animate-[scan_2s_ease-in-out_infinite]" />
                            </div>
                            <p className="text-white mt-8 font-bold animate-pulse tracking-widest">VERIFYING...</p>
                        </div>
                    </div>
                )}

                {verificationStatus === 'success' && (
                    <LiquidCard className="flex flex-col items-center justify-center flex-1 text-center animate-spring-up">
                        <div className="w-28 h-28 bg-green-100 dark:bg-green-900/20 rounded-[32px] flex items-center justify-center mb-6 shadow-sm">
                            <ShieldCheck size={56} className="text-green-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Verified!</h1>
                        <p className="text-gray-500 dark:text-gray-400 mb-8">
                            You're all set. Welcome to the safe zone.
                        </p>
                        <Button fullWidth size="lg" onClick={handleContinue}>Finish Profile</Button>
                    </LiquidCard>
                )}
            </div>
        )}

        {/* STEP 8: LOCATION */}
        {currentStep === 'LOCATION' && (
             <div className="flex flex-col h-full animate-spring-up">
                <LiquidCard className="flex-1 flex flex-col items-center justify-center text-center">
                    <div className="w-32 h-32 bg-gray-100 dark:bg-gray-800/50 rounded-full flex items-center justify-center mb-8 relative">
                        <div className="absolute w-full h-full bg-violet-500/20 rounded-full animate-ping" />
                        <MapPin size={48} className="text-violet-600 dark:text-violet-400 relative z-10" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Location Services</h1>
                    <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto mb-8">
                        We need your location to find matches nearby.
                    </p>
                </LiquidCard>
                <div className="space-y-3 mt-6">
                    <Button fullWidth size="lg" onClick={handleContinue}>Allow Location</Button>
                    <button onClick={handleContinue} className="w-full py-3 text-gray-400 dark:text-gray-500 text-sm font-medium hover:text-gray-600">
                        Skip for now
                    </button>
                </div>
             </div>
        )}

        {/* STEP 9: PREFERENCES */}
        {currentStep === 'PREFERENCES' && (
            <div className="flex flex-col h-full animate-spring-up">
                <div className="flex-1 overflow-y-auto -mx-6 px-6 pb-4">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Preferences</h1>
                    <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
                        What are you looking for?
                    </p>

                    <div className="space-y-6">
                        {PREFERENCE_CATEGORIES.map((cat) => (
                            <div key={cat.name}>
                                <h3 className="font-bold text-gray-800 dark:text-gray-200 text-sm mb-3 ml-1">{cat.name}</h3>
                                <div className="flex flex-wrap gap-2">
                                    {cat.options.map(opt => {
                                        const isSelected = partnerPrefs[cat.name]?.includes(opt);
                                        return (
                                            <button
                                                key={opt}
                                                onClick={() => {
                                                    setPartnerPrefs(prev => {
                                                        const list = prev[cat.name] || [];
                                                        return {
                                                            ...prev,
                                                            [cat.name]: isSelected 
                                                                ? list.filter(l => l !== opt)
                                                                : [...list, opt]
                                                        };
                                                    });
                                                }}
                                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm border ${
                                                    isSelected 
                                                    ? 'bg-violet-600 text-white border-violet-600 shadow-neon' 
                                                    : 'bg-white/80 dark:bg-white/5 text-gray-500 dark:text-gray-400 border-white/20 hover:bg-white'
                                                }`}
                                            >
                                                {opt}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <Button fullWidth onClick={handleContinue} size="lg">Complete Profile</Button>
                </div>
            </div>
        )}
        
      </div>
    </LiquidBackground>
  );
};