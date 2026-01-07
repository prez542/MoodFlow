import { motion } from 'framer-motion';
import type { QuizQuestion as QuizQuestionType, QuizOption } from '../../types';

interface QuizQuestionProps {
  question: QuizQuestionType;
  selectedOption: string | null;
  onSelect: (optionId: string) => void;
  direction: number; // 1 for forward, -1 for backward
}

const containerVariants = {
  hidden: (direction: number) => ({
    x: direction > 0 ? 100 : -100,
    opacity: 0,
  }),
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -100 : 100,
    opacity: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  }),
};

const optionVariants = {
  hidden: { 
    opacity: 0, 
    y: 20, 
    scale: 0.9 
  },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 25,
    },
  },
};

function OptionCard({ 
  option, 
  isSelected, 
  onSelect 
}: { 
  option: QuizOption; 
  isSelected: boolean; 
  onSelect: () => void;
}) {
  return (
    <motion.button
      variants={optionVariants}
      onClick={onSelect}
      whileHover={{ 
        scale: 1.03, 
        y: -4,
        boxShadow: '0 12px 30px rgba(184, 162, 230, 0.25)',
      }}
      whileTap={{ scale: 0.98 }}
      className={`
        relative w-full p-4 rounded-2xl text-left
        transition-all duration-300 cursor-pointer
        ${isSelected 
          ? 'bg-gradient-to-br from-pastel-lavender/60 to-pastel-rose/60 border-2 border-accent-lavender shadow-elegant' 
          : 'bg-white/70 border border-accent-lavender/20 hover:bg-white/90 shadow-soft'
        }
      `}
    >
      {/* Selection ring animation */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="absolute inset-0 rounded-2xl ring-2 ring-accent-lavender ring-offset-2 ring-offset-cream-50"
        />
      )}

      <div className="flex items-center gap-4">
        {/* Emoji with bounce animation on select */}
        <motion.span
          key={isSelected ? 'selected' : 'unselected'}
          initial={isSelected ? { scale: 0.5, rotate: -10 } : false}
          animate={isSelected ? { 
            scale: [0.5, 1.3, 1], 
            rotate: [-10, 10, 0] 
          } : { scale: 1, rotate: 0 }}
          transition={{ 
            type: 'spring', 
            stiffness: 400, 
            damping: 10 
          }}
          className="text-4xl"
        >
          {option.emoji}
        </motion.span>

        {/* Label */}
        <span className={`
          text-lg font-body font-medium
          ${isSelected ? 'text-elegant-charcoal' : 'text-elegant-slate'}
        `}>
          {option.label}
        </span>

        {/* Checkmark for selected */}
        {isSelected && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 15, delay: 0.1 }}
            className="ml-auto w-6 h-6 rounded-full bg-accent-lavender flex items-center justify-center"
          >
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>
        )}
      </div>
    </motion.button>
  );
}

export function QuizQuestion({ question, selectedOption, onSelect, direction }: QuizQuestionProps) {
  return (
    <motion.div
      key={question.id}
      custom={direction}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="w-full max-w-lg mx-auto"
    >
      {/* Question text */}
      <motion.h2
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-2xl sm:text-3xl font-display font-semibold text-elegant-charcoal text-center mb-8"
      >
        {question.question}
      </motion.h2>

      {/* Options grid */}
      <motion.div
        variants={containerVariants}
        className="flex flex-col gap-3"
      >
        {question.options.map((option) => (
          <OptionCard
            key={option.id}
            option={option}
            isSelected={selectedOption === option.id}
            onSelect={() => onSelect(option.id)}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}

