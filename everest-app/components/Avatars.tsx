
import React from 'react';

export const YakAvatar: React.FC = () => (
  <svg width="40" height="40" viewBox="0 0 12 12" style={{ shapeRendering: 'crispEdges' }}>
    {/* Body */}
    <rect x="2" y="5" width="8" height="5" fill="#5d4037" />
    <rect x="3" y="6" width="6" height="3" fill="#4e342e" />
    {/* Head */}
    <rect x="8" y="3" width="3" height="4" fill="#5d4037" />
    {/* Horns */}
    <rect x="8" y="2" width="1" height="1" fill="#cfd8dc" />
    <rect x="10" y="2" width="1" height="1" fill="#cfd8dc" />
    {/* Legs */}
    <rect x="3" y="10" width="1" height="1" fill="#212121" />
    <rect x="6" y="10" width="1" height="1" fill="#212121" />
    <rect x="9" y="10" width="1" height="1" fill="#212121" />
  </svg>
);

export const YetiAvatar: React.FC = () => (
  <svg width="40" height="40" viewBox="0 0 12 12" style={{ shapeRendering: 'crispEdges' }}>
    {/* Fur Body */}
    <rect x="3" y="2" width="6" height="9" fill="#eceff1" />
    <rect x="2" y="4" width="8" height="6" fill="#f5f5f5" />
    {/* Face */}
    <rect x="4" y="3" width="4" height="4" fill="#cfd8dc" />
    <rect x="4" y="4" width="1" height="1" fill="#00e5ff" /> {/* Cyan eyes */}
    <rect x="7" y="4" width="1" height="1" fill="#00e5ff" />
    {/* Arms */}
    <rect x="1" y="5" width="2" height="4" fill="#eceff1" />
    <rect x="9" y="5" width="2" height="4" fill="#eceff1" />
  </svg>
);

export const LeopardAvatar: React.FC = () => (
  <svg width="40" height="40" viewBox="0 0 12 12" style={{ shapeRendering: 'crispEdges' }}>
    {/* Body */}
    <rect x="2" y="6" width="8" height="3" fill="#b0bec5" />
    {/* Spots */}
    <rect x="3" y="7" width="1" height="1" fill="#37474f" />
    <rect x="7" y="7" width="1" height="1" fill="#37474f" />
    {/* Head */}
    <rect x="8" y="4" width="3" height="3" fill="#b0bec5" />
    <rect x="10" y="5" width="1" height="1" fill="#263238" />
    {/* Tail */}
    <rect x="0" y="5" width="3" height="2" fill="#b0bec5" />
    {/* Legs */}
    <rect x="3" y="9" width="1" height="2" fill="#78909c" />
    <rect x="8" y="9" width="1" height="2" fill="#78909c" />
  </svg>
);

export const OwlAvatar: React.FC = () => (
  <svg width="40" height="40" viewBox="0 0 12 12" style={{ shapeRendering: 'crispEdges' }}>
    {/* Ears/Tufts */}
    <rect x="4" y="3" width="1" height="1" fill="#e0e0e0" />
    <rect x="7" y="3" width="1" height="1" fill="#e0e0e0" />
    {/* Body */}
    <rect x="4" y="4" width="4" height="6" fill="#ffffff" />
    <rect x="3" y="5" width="6" height="4" fill="#f5f5f5" />
    {/* Eyes */}
    <rect x="4" y="6" width="1" height="1" fill="#ffab00" />
    <rect x="7" y="6" width="1" height="1" fill="#ffab00" />
    {/* Beak */}
    <rect x="5.5" y="7" width="1" height="1" fill="#ff6d00" />
    {/* Wings */}
    <rect x="3" y="6" width="1" height="3" fill="#e0e0e0" />
    <rect x="8" y="6" width="1" height="3" fill="#e0e0e0" />
  </svg>
);
