import {
  Activity,
  Bike,
  Dumbbell,
  Flame,
  Footprints,
  Waves,
  Wind,
} from 'lucide-react';
import type { WorkoutType } from '../types/fitness';
import { WORKOUT_TYPE_META } from '../lib/fitnessStore';

interface WorkoutIconProps {
  type: WorkoutType;
  size?: number;
}

export function WorkoutIcon({ type, size = 18 }: WorkoutIconProps) {
  const meta = WORKOUT_TYPE_META[type];
  const renderIcon = () => {
    switch (type) {
      case 'Cardio':
        return <Activity size={size} strokeWidth={2} />;
      case 'Strength':
        return <Dumbbell size={size} strokeWidth={2} />;
      case 'Cycling':
        return <Bike size={size} strokeWidth={2} />;
      case 'Yoga':
        return <Wind size={size} strokeWidth={2} />;
      case 'HIIT':
        return <Flame size={size} strokeWidth={2} />;
      case 'Walking':
        return <Footprints size={size} strokeWidth={2} />;
      case 'Swimming':
        return <Waves size={size} strokeWidth={2} />;
    }
  };

  return (
    <span
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/5 dark:border-white/5"
      style={{
        backgroundColor: meta.softBg,
        color: meta.color,
      }}
      aria-hidden="true"
    >
      {renderIcon()}
    </span>
  );
}
