import { motion } from 'framer-motion';
import type { Mood } from '../../types';

interface MoodPickerProps {
  moods: Mood[];
  selectedMood: string | null;
  onMoodSelect: (moodId: string) => void;
  disabled?: boolean;
}

export function MoodPicker({ moods, selectedMood, onMoodSelect, disabled }: MoodPickerProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-center text-elegant-silver text-sm font-medium">
        Pick your mood
      </h3>
      <div className="flex flex-wrap justify-center gap-3">
        {moods.map((mood, index) => (
          <motion.button
            key={mood.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.1, y: -5 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => !disabled && onMoodSelect(mood.id)}
            disabled={disabled}
            className={`relative group w-16 h-16 rounded-2xl transition-all shadow-soft hover:shadow-elegant ${
              disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
            }`}
            style={{
              backgroundColor: selectedMood === mood.id ? mood.color + '60' : 'rgba(255,255,255,0.8)',
              border: selectedMood === mood.id ? `2px solid ${mood.color}` : '2px solid rgba(200, 180, 220, 0.15)',
            }}
          >
            <span className="text-2xl">{mood.emoji}</span>
            
            {/* Label tooltip - shows on parent hover */}
            <span
              className="absolute -bottom-9 left-1/2 -translate-x-1/2 text-xs text-elegant-charcoal whitespace-nowrap bg-white/95 px-3 py-1.5 rounded-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 shadow-elegant border border-accent-lavender/20 z-50"
            >
              {mood.label}
              {/* Tooltip arrow */}
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white/95 border-l border-t border-accent-lavender/20 rotate-45" />
            </span>

            {/* Selection indicator */}
            {selectedMood === mood.id && (
              <motion.div
                layoutId="mood-selected"
                className="absolute inset-0 rounded-2xl ring-2 ring-offset-2 ring-offset-cream-50"
                style={{ ['--tw-ring-color' as string]: mood.color }}
                transition={{ type: 'spring', bounce: 0.3 }}
              />
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
