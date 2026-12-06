import React from 'react';
import { Activity, BookOpen, Camera, Code, Gamepad2, Heart, Music } from 'lucide-react';
import type { CommunityCategoryIcon } from '../types';

export interface CategoryIconProps {
  icon: CommunityCategoryIcon;
  size?: number;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ icon, size = 28 }) => {
  switch (icon) {
    case 'code':
      return <Code size={size} strokeWidth={2} aria-hidden="true" />;
    case 'camera':
      return <Camera size={size} strokeWidth={2} aria-hidden="true" />;
    case 'activity':
      return <Activity size={size} strokeWidth={2} aria-hidden="true" />;
    case 'gamepad':
      return <Gamepad2 size={size} strokeWidth={2} aria-hidden="true" />;
    case 'book-open':
      return <BookOpen size={size} strokeWidth={2} aria-hidden="true" />;
    case 'music':
      return <Music size={size} strokeWidth={2} aria-hidden="true" />;
    case 'heart':
      return <Heart size={size} strokeWidth={2} aria-hidden="true" />;
  }
};
