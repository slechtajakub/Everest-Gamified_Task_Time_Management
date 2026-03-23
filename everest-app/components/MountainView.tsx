
import React from 'react';
import { PixelClimber } from './Climber';
import { YakAvatar, YetiAvatar, LeopardAvatar, OwlAvatar } from './Avatars';
import { SUMMIT_METERS } from '../constants';
import { AvatarId } from '../types';

interface MountainViewProps {
  altitude: number;
  avatarId?: AvatarId;
}

export const MountainView: React.FC<MountainViewProps> = ({ altitude, avatarId = 'climber' }) => {
  // Normalize progress to 0-1 for cleaner math
  const normalizedProgress = Math.min(altitude / SUMMIT_METERS, 1);
  
  /**
   * Shifted Mountain Geometry Downwards:
   * New Base Y: 285 (Close to the bottom of the 300px height)
   * New Summit Y: 40 (Lower than before to prevent cutting off flags/text)
   * Climb Vertical range: 245 units (285 - 40)
   * Horizontal range: 20 to 250 (230 units horizontally)
   */
  const climberX = 20 + (normalizedProgress * 230) - 6; 
  const climberY = 285 - (normalizedProgress * 245) - 15; 

  const renderAvatar = () => {
    switch (avatarId) {
      case 'thomas': return <PixelClimber variant="thomas" />;
      case 'yak': return <YakAvatar />;
      case 'yeti': return <YetiAvatar />;
      case 'leopard': return <LeopardAvatar />;
      case 'owl': return <OwlAvatar />;
      default: return <PixelClimber variant="george" />;
    }
  };

  return (
    <div className="bg-[#0f172a] pixel-border aspect-square md:aspect-video relative overflow-hidden flex flex-col justify-end p-8">
      {/* Altimeter */}
      <div className="absolute top-8 left-8 border-l-4 border-blue-500 pl-4 z-20">
        <p className="text-4xl font-black text-white leading-none">{Math.round(altitude)}M</p>
        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Current Altitude</p>
      </div>

      <svg viewBox="0 0 500 300" className="w-full h-full">
        <defs>
          <pattern id="pixelGrid" width="10" height="10" patternUnits="userSpaceOnUse">
            <rect width="10" height="10" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="500" height="300" fill="url(#pixelGrid)" />
        
        {/* Background Ranges shifted to new base y=285 */}
        <path d="M0,285 L80,205 L130,245 L200,165 L300,225 L400,145 L500,285 Z" fill="#111827" />
        <path d="M0,285 L120,185 L180,225 L280,135 L380,205 L500,285 Z" fill="#1e293b" />
        
        {/* Main Mt. Everest Triangle - Adjusted for better visibility at top */}
        <g>
          <path d="M20,285 L250,40 L480,285 Z" fill="#334155" />
          {/* Snow cap shifted to new summit at y=40 */}
          <path d="M250,40 L320,110 L280,125 L250,150 L220,125 L180,110 Z" fill="white" />
          <path d="M250,40 L250,285 L480,285 Z" fill="rgba(0,0,0,0.2)" />
        </g>

        {/* Checkpoints (Flags) aligned with new slope y=285 to y=40 */}
        {[2000, 4000, 6000, 8000, SUMMIT_METERS].map(m => {
          const mProgress = m / SUMMIT_METERS;
          const mx = 20 + (mProgress * 230);
          const my = 285 - (mProgress * 245);
          
          const flagColor = "#ef4444"; 

          return (
            <g key={m} transform={`translate(${mx}, ${my})`}>
              <rect x="0" y="-12" width="2" height="15" fill="#94a3b8" />
              <rect x="2" y="-12" width="8" height="6" fill={flagColor} />
              
              <text 
                x="-10" 
                y="-2" 
                fill="#fff" 
                textAnchor="end"
                fontSize="12" 
                className="font-black uppercase tracking-wider pointer-events-none"
                style={{ 
                  paintOrder: 'stroke', 
                  stroke: '#000', 
                  strokeWidth: '4px',
                  strokeLinejoin: 'round'
                }}
              >
                {m === SUMMIT_METERS ? 'SUMMIT' : `${m}M`}
              </text>
            </g>
          );
        })}

        {/* Avatar position updated */}
        <g transform={`translate(${climberX}, ${climberY}) scale(1.0)`} className="transition-all duration-1000 ease-in-out">
          {renderAvatar()}
        </g>
      </svg>

      <div className="w-full bg-slate-900 p-1 mt-4 border-2 border-slate-800 z-10">
        <div 
          className="h-4 bg-blue-500 transition-all duration-500 relative"
          style={{ width: `${Math.min(normalizedProgress * 100, 100)}%`, boxShadow: 'inset -4px 0 0 rgba(0,0,0,0.2)' }}
        >
           <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
        </div>
      </div>
      <p className="text-[10px] text-slate-500 mt-2 text-center uppercase font-bold tracking-widest">
        {altitude >= SUMMIT_METERS ? 'CONGRATULATIONS! YOU REACHED THE SUMMIT!' : `${Math.round(SUMMIT_METERS - altitude)}m left to summit`}
      </p>
    </div>
  );
};
