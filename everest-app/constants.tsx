import React from 'react';
import { 
  ClipboardCheck, Book, Star, Target, Heart, Flag, 
  Dumbbell, Home, Zap, Package, 
  CheckCircle, Code
} from 'lucide-react';
import { Category, Difficulty } from './types';

export const SUMMIT_METERS = 8848;

export const DIFFICULTY_METERS: Record<Difficulty, number> = {
  'Easy': 10,
  'Medium': 50,
  'Hard': 100
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'tasks', name: 'General', icon: 'ClipboardCheck', color: 'blue' },
  { id: 'study', name: 'Learning', icon: 'Book', color: 'yellow' },
  { id: 'goals', name: 'Lifestyle', icon: 'Dumbbell', color: 'cyan' },
  { id: 'other', name: 'Others', icon: 'Package', color: 'purple' }
];

export const ICON_MAP: Record<string, React.ReactNode> = {
  ClipboardCheck: <ClipboardCheck size={16} />,
  Book: <Book size={16} />,
  Target: <Target size={16} />,
  Star: <Star size={16} />,
  Heart: <Heart size={16} />,
  Flag: <Flag size={16} />,
  Dumbbell: <Dumbbell size={16} />,
  Home: <Home size={16} />,
  Zap: <Zap size={16} />,
  Package: <Package size={16} />,
  CheckCircle: <CheckCircle size={16} />,
  Code: <Code size={16} />,
};

export const COLOR_CLASSES: Record<string, { text: string; bg: string; border: string; accent: string }> = {
  blue: { text: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-500', accent: 'bg-blue-500' },
  yellow: { text: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-500', accent: 'bg-yellow-500' },
  emerald: { text: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-500', accent: 'bg-emerald-500' },
  purple: { text: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-500', accent: 'bg-purple-500' },
  rose: { text: 'text-rose-400', bg: 'bg-rose-400/10', border: 'border-rose-500', accent: 'bg-rose-500' },
  orange: { text: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-500', accent: 'bg-orange-500' },
  cyan: { text: 'text-cyan-400', bg: 'bg-cyan-400/10', border: 'border-cyan-500', accent: 'bg-cyan-500' }
};