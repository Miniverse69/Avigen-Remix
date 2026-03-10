
import React from 'react';
import { AppTheme } from '../types';

interface BrandIconProps {
  className?: string;
  theme?: AppTheme;
  glow?: boolean;
}

const BrandIcon: React.FC<BrandIconProps> = ({ className = "w-12 h-12", theme = 'emerald_elite', glow = true }) => {
  const getColors = () => {
    switch (theme) {
      case 'imperial_ruby': return { primary: '#db2777', secondary: '#9d174d' };
      case 'majestic_midnight': return { primary: '#f59e0b', secondary: '#b45309' };
      default: return { primary: '#10b981', secondary: '#065f46' };
    }
  };

  const colors = getColors();

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {glow && (
        <div 
          className="absolute inset-0 blur-2xl opacity-40 animate-pulse rounded-full"
          style={{ backgroundColor: colors.primary }}
        ></div>
      )}
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="relative z-10 w-full h-full">
        {/* Abstract Bird / DNA Helix Hybrid */}
        <path 
          d="M20 40C20 40 35 25 55 25C75 25 85 45 80 65C75 85 55 85 40 75C25 65 15 80 15 80" 
          stroke={colors.primary} 
          strokeWidth="8" 
          strokeLinecap="round" 
        />
        <path 
          d="M35 35C35 35 45 45 55 45C65 45 75 35 75 35" 
          stroke={colors.secondary} 
          strokeWidth="4" 
          strokeLinecap="round" 
          strokeDasharray="4 8"
        />
        <circle cx="55" cy="35" r="5" fill="white" />
        <path 
          d="M25 60L35 70M40 55L50 65M55 50L65 60" 
          stroke="white" 
          strokeWidth="3" 
          strokeLinecap="round"
          opacity="0.6"
        />
      </svg>
    </div>
  );
};

export default BrandIcon;
