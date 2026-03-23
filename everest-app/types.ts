export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type AvatarId = 'climber' | 'thomas' | 'yak' | 'yeti' | 'leopard' | 'owl';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  categoryId: string;
  difficulty: Difficulty;
  meters: number;
  completed: boolean;
  createdAt: number;
}

export interface Stats {
  totalAltitude: number;
  studyTimeSeconds: number;
  peakAltitude: number;
}