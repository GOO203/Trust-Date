import React, { useState } from 'react';
import { Button } from '../components/Button';
import { BackButton } from '../components/BackButton';
import { Phone, Mail, ShieldCheck } from 'lucide-react';
import { LiquidBackground, LiquidCard, LiquidInput, LiquidHeader } from '../components/LiquidTheme';

interface LoginScreenProps {
  onLoginSuccess: (user: any) => void;
  onBack: () => void;
}

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.26.81-.58z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-1.02 3.65-1.02.52 0 2.52.2 3.6 1.77-3.08 1.6-2.57 6.13.43 7.64-.67 1.83-1.6 3.16-2.76 3.84zm-3.37-14.8c.64-1.12 1.99-1.99 3.2-1.99.18 1.54-.93 2.92-2.08 3.53-.78.43-2.09.84-2.88.08-.09-1.08.66-2.3 1.76-1.62z" />
  </svg>
);

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, onBack }) => {
  const [method, setMethod] = useState<'selection' | 'phone' | 'email'>('selection');
  const [input, setInput] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'input' | 'otp'>('input');
  const [loading, setLoading] = useState(false);

  const getEnv = () => {
       try {
           const meta = import.meta as any;
           return (meta && meta.env) ? meta.env : {};
       } catch {
           return {};
       }
  };
  const env = getEnv();
  const REDIRECT_URI = window.location.origin;

  const handleAppleLogin = () => {
    const CLIENT_ID = env.VITE_APPLE_CLIENT_ID; 
    const APPLE_AUTH_URL = 'https://appleid.apple.com/auth/authorize';
    
    if (!CLIENT_ID) {
        console.warn("Apple Client ID missing. Simulating redirect for Demo.");
        window.location.href = `${REDIRECT_URI}/?code=MOCK_APPLE_CODE&state=apple_login`;
        return;
    }

    const params = new URLSearchParams({
        client_id: CLIENT_ID,
        redirect_uri: REDIRECT_URI, 
        response_type: 'code',
        response_mode: 'query',
        scope: 'name email',
        state: 'apple_login',
        nonce: Date.now().toString()
    });

    window.location.href = `${APPLE_AUTH_URL}?${params.toString()}`;
  };

  const handleGoogleLogin = () => {
    const CLIENT_ID = env.VITE_GOOGLE_CLIENT_ID;
    const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';

    if (!CLIENT_ID) {
        console.warn("Google Client ID missing. Simulating redirect for Demo.");
        window.location.href = `${REDIRECT_URI}/?code=MOCK_GOOGLE_CODE&state=google_login`;
        return;
    }

    const params = new URLSearchParams({
        client_id: CLIENT_ID,
        redirect_uri: REDIRECT_URI, 
        response_type: 'code',
        scope: 'openid email profile',
        access_type: 'offline',
        prompt: 'consent',
        state: 'google_login'
    });

    window.location.href = `${GOOGLE_AUTH_URL}?${params.toString()}`;
  };

  const handleSendCode = () => {
    if(!input) return;
    setLoading(true);
    setTimeout(() => {
        setLoading(false);
        setStep('otp');
    }, 1000);
  };

  const handleVerify = () => {
     setLoading(true);
     setTimeout(() => {
         setLoading(false);
         onLoginSuccess({
             id: 'phone_user',
             name: 'New User',
             isVerified: false
         });
     }, 1500);
  };

  const Header = () => (
    <LiquidHeader className="flex items-center">
        <BackButton 
            onClick={() => { 
                if (method !== 'selection') {
                    if (step === 'otp') setStep('input');
                    else setMethod('selection');
                } else {
                    onBack();
                }
            }} 
            label={method !== 'selection' ? "Back" : "Home"}
        />
    </LiquidHeader>
  );

  return (
    <LiquidBackground>
        <Header />
        
        {method === 'selection' ? (
            <div className="flex-1 flex flex-col px-6 pt-8 pb-10">
                 <div className="flex flex-col items-center mb-8 animate-fade-in-up">
                      <div className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-[28px] flex items-center justify-center mb-6 text-violet-600 dark:text-violet-300 shadow-glass border border-white/30">
                          <ShieldCheck size={40} />
                      </div>
                      <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white tracking-tight">TrustDate</h2>
                      <p className="text-gray-500 dark:text-gray-400 font-medium">Safe connections, real people.</p>
                  </div>

                  <LiquidCard className="space-y-4">
                      <button 
                          onClick={handleAppleLogin}
                          className="flex items-center justify-center w-full bg-black dark:bg-white text-white dark:text-black rounded-2xl py-4 font-semibold shadow-lg hover:scale-[1.02] active:scale-95 transition-all relative"
                      >
                          <span className="absolute left-6"><AppleIcon /></span>
                          Continue with Apple
                      </button>

                      <button 
                          onClick={handleGoogleLogin}
                          className="flex items-center justify-center w-full bg-white dark:bg-gray-800 text-gray-700 dark:text-white border border-gray-200 dark:border-gray-600 rounded-2xl py-4 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 active:scale-95 transition-all relative"
                      >
                          <span className="absolute left-6"><GoogleIcon /></span>
                          Continue with Google
                      </button>

                      <div className="relative py-2">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-gray-300/30 dark:border-gray-600" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase tracking-wider font-bold">
                                <span className="bg-transparent px-3 text-gray-400">or</span>
                            </div>
                       </div>

                       <div className="grid grid-cols-2 gap-3">
                        <button 
                            onClick={() => setMethod('phone')} 
                            className="flex items-center justify-center gap-2 py-4 bg-gray-100/50 dark:bg-gray-800/50 rounded-2xl font-semibold text-sm text-gray-800 dark:text-white hover:bg-white dark:hover:bg-gray-700 transition-colors border border-transparent hover:border-violet-500/30"
                        >
                            <Phone size={18} /> Phone
                        </button>
                        <button 
                            onClick={() => setMethod('email')} 
                            className="flex items-center justify-center gap-2 py-4 bg-gray-100/50 dark:bg-gray-800/50 rounded-2xl font-semibold text-sm text-gray-800 dark:text-white hover:bg-white dark:hover:bg-gray-700 transition-colors border border-transparent hover:border-violet-500/30"
                        >
                            <Mail size={18} /> Email
                        </button>
                      </div>
                  </LiquidCard>

                  <div className="mt-auto pt-6 text-[11px] text-center text-gray-400 font-medium">
                      By continuing, you agree to our Terms & Privacy Policy.
                  </div>
            </div>
        ) : (
            <div className="flex-1 flex flex-col px-6 pt-10">
                <div className="mb-8 px-2 animate-fade-in-up">
                    <h2 className="text-3xl font-bold mb-3 text-gray-900 dark:text-white">
                        {step === 'input' ? (method === 'phone' ? 'Mobile Number' : 'Email Address') : 'Verification'}
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 text-base leading-relaxed">
                        {step === 'input' 
                            ? `Enter your details to receive a secure code.` 
                            : `We sent a code to ${input}.`}
                    </p>
                </div>

                <LiquidCard className="space-y-6">
                    {step === 'input' ? (
                        <>
                            <LiquidInput 
                                type={method === 'phone' ? 'tel' : 'email'}
                                placeholder={method === 'phone' ? '+1 555 000 0000' : 'name@example.com'}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                autoFocus
                            />
                            <Button fullWidth size="lg" onClick={handleSendCode} isLoading={loading} disabled={!input}>
                                Send Code
                            </Button>
                        </>
                    ) : (
                        <>
                            <input 
                                type="text" 
                                placeholder="0000"
                                className="w-full text-center text-5xl font-bold bg-transparent text-gray-900 dark:text-white tracking-[1rem] border-b-2 border-gray-200 dark:border-gray-700 py-4 focus:outline-none focus:border-violet-500"
                                value={otp}
                                onChange={(e) => {
                                    if (e.target.value.length <= 4) setOtp(e.target.value);
                                    if (e.target.value.length === 4) handleVerify();
                                }}
                                maxLength={4}
                                autoFocus
                            />
                            <Button fullWidth size="lg" onClick={handleVerify} isLoading={loading} disabled={otp.length !== 4}>
                                Verify & Login
                            </Button>
                        </>
                    )}
                </LiquidCard>
            </div>
        )}
    </LiquidBackground>
  );
};