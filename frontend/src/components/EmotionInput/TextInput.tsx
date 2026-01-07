import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface TextInputProps {
  onSubmit: (text: string) => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export function TextInput({ onSubmit, isLoading, disabled }: TextInputProps) {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !isLoading && !disabled) {
      onSubmit(text.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tell me how you're feeling today..."
          disabled={disabled || isLoading}
          className="w-full h-32 px-5 py-4 rounded-2xl bg-white/80 border border-accent-lavender/20 text-elegant-charcoal placeholder-elegant-silver resize-none focus:outline-none focus:ring-2 focus:ring-accent-lavender/40 focus:border-accent-lavender/30 transition-all disabled:opacity-50 shadow-soft"
        />
        
        {/* Character count */}
        <span className="absolute bottom-3 right-3 text-xs text-elegant-silver">
          {text.length}/500
        </span>
      </div>

      <motion.button
        type="submit"
        disabled={!text.trim() || isLoading || disabled}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full py-4 rounded-xl text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-dreamy"
        style={{
          background: 'linear-gradient(135deg, #8B7BB8 0%, #D4839A 100%)',
          boxShadow: '0 4px 20px rgba(139, 123, 184, 0.3)',
        }}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Analyzing your emotions...
          </>
        ) : (
          'Analyze & Get Recommendations'
        )}
      </motion.button>
    </form>
  );
}
