import React from 'react';

/**
 * The base container for any Liquid Theme view.
 * Provides the animated gradients and frosted glass background.
 */
export const LiquidBackground: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = '' }) => (
  <div className={`relative w-full h-full overflow-hidden bg-liquid-bg dark:bg-liquid-dark-bg ${className}`}>
    {/* Animated Blobs */}
    <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 dark:bg-purple-900/30 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-70 animate-blob"></div>
    <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 dark:bg-yellow-900/30 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
    <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 dark:bg-pink-900/30 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
    
    {/* Content */}
    <div className="relative z-10 w-full h-full flex flex-col">
      {children}
    </div>
  </div>
);

/**
 * A highly-blurred, glass-effect card used for major UI blocks.
 */
export const LiquidCard: React.FC<{ children: React.ReactNode, className?: string, delay?: string }> = ({ children, className = '', delay = '0s' }) => (
  <div 
    className={`bg-glass-white dark:bg-glass-black backdrop-blur-xl rounded-[32px] shadow-glass dark:shadow-glass-dark border border-white/40 dark:border-white/5 p-6 animate-spring-up ${className}`}
    style={{ animationDelay: delay }}
  >
    {children}
  </div>
);

/**
 * A subtle glass container for smaller items like list rows.
 */
export const LiquidGlass: React.FC<{ children: React.ReactNode, className?: string, onClick?: () => void }> = ({ children, className = '', onClick }) => (
  <div 
    onClick={onClick}
    className={`bg-white/40 dark:bg-black/40 backdrop-blur-md rounded-2xl border border-white/20 dark:border-white/10 ${onClick ? 'active:scale-95 transition-transform cursor-pointer' : ''} ${className}`}
  >
    {children}
  </div>
);

/**
 * Styled input matching the liquid theme.
 */
export const LiquidInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>((props, ref) => (
  <input 
    {...props}
    ref={ref}
    className={`w-full bg-white/50 dark:bg-black/30 backdrop-blur-sm rounded-2xl px-4 py-3 text-lg outline-none border-2 border-transparent focus:border-ios-blue/50 focus:bg-white/70 dark:focus:bg-black/50 transition-all placeholder-gray-400 dark:text-white ${props.className}`}
  />
));
LiquidInput.displayName = "LiquidInput";

/**
 * Header with heavy blur.
 */
export const LiquidHeader: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = '' }) => (
  <div className={`sticky top-0 z-20 bg-white/70 dark:bg-black/70 backdrop-blur-xl border-b border-white/20 dark:border-white/10 px-4 py-3 ${className}`}>
    {children}
  </div>
);