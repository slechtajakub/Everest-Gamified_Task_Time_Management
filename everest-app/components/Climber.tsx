
import React from 'react';

interface ClimberProps {
  variant?: 'george' | 'thomas';
}

export const PixelClimber: React.FC<ClimberProps> = ({ variant = 'george' }) => {
  const isThomas = variant === 'thomas';
  const parkaColor = isThomas ? '#0ea5e9' : '#ef4444'; // Sky Blue vs Red
  const parkaShadow = isThomas ? '#0284c7' : '#dc2626';
  const helmetColor = isThomas ? '#facc15' : '#ffffff'; // Yellow vs White
  
  return (
    <svg width="40" height="40" viewBox="0 0 10 10" style={{ shapeRendering: 'crispEdges' }}>
      {/* Backpack */}
      <rect x="2" y="3" width="2" height="4" fill="#1e293b" />
      
      {/* Body (Parka) */}
      <rect x="4" y="3" width="3" height="5" fill={parkaColor} />
      <rect x="5" y="4" width="1" height="3" fill={parkaShadow} />
      
      {/* Head (Helmet) */}
      <rect x="4" y="0" width="3" height="3" fill={helmetColor} />
      <rect x="4" y="1" width="3" height="1" fill="#1e293b" /> {/* Goggles */}
      
      {/* Legs (Dark Trousers) */}
      <rect x="4" y="8" width="1" height="2" fill="#0f172a" />
      <rect x="6" y="8" width="1" height="1" fill="#0f172a" />
      
      {/* The Ice Axe */}
      <g transform="translate(7, 3)">
        <rect x="0" y="0" width="1" height="5" fill="#94a3b8" />
        <rect x="-1" y="0" width="3" height="1" fill="#cbd5e1" />
      </g>
      
      {/* Arm holding the axe */}
      <rect x="7" y="4" width="1" height="1" fill={parkaColor} />
    </svg>
  );
};
