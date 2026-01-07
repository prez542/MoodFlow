import { motion } from 'framer-motion';

interface QuizProgressProps {
  currentStep: number;
  totalSteps: number;
}

export function QuizProgress({ currentStep, totalSteps }: QuizProgressProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      {/* Progress dots */}
      <div className="flex items-center gap-3">
        {Array.from({ length: totalSteps }).map((_, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;

          return (
            <motion.div
              key={index}
              initial={false}
              animate={{
                scale: isActive ? 1.3 : 1,
                opacity: isCompleted || isActive ? 1 : 0.4,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="relative"
            >
              <motion.div
                className={`w-3 h-3 rounded-full transition-colors duration-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-accent-lavender to-accent-rose'
                    : isCompleted
                    ? 'bg-accent-lavender'
                    : 'bg-elegant-pearl'
                }`}
              />
              
              {/* Glow effect for active dot */}
              {isActive && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1.8, opacity: 0.3 }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    repeatType: 'reverse',
                  }}
                  className="absolute inset-0 rounded-full bg-accent-lavender"
                />
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="w-48 h-1.5 bg-elegant-pearl/50 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
          transition={{ type: 'spring', stiffness: 100, damping: 15 }}
          className="h-full rounded-full bg-gradient-to-r from-accent-lavender to-accent-rose"
        />
      </div>

      {/* Step indicator text */}
      <motion.span
        key={currentStep}
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xs text-elegant-silver font-body"
      >
        Question {currentStep + 1} of {totalSteps}
      </motion.span>
    </div>
  );
}

