import { motion } from 'framer-motion';
import { Sparkles, Heart, BarChart3, History, Home, ClipboardList } from 'lucide-react';
import type { AppView } from '../../types';

interface HeaderProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
}

const navItems: { id: AppView; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
  { id: 'quiz', label: 'Quiz', icon: <ClipboardList className="w-5 h-5" /> },
  { id: 'favorites', label: 'Favorites', icon: <Heart className="w-5 h-5" /> },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" /> },
  { id: 'history', label: 'History', icon: <History className="w-5 h-5" /> },
];

export function Header({ currentView, onViewChange }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-accent-lavender/10 shadow-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-lavender to-accent-rose flex items-center justify-center shadow-soft">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-display font-semibold text-elegant-charcoal">
              MoodFlow
            </span>
          </motion.div>

          {/* Navigation */}
          <nav className="hidden sm:flex items-center gap-1">
            {navItems.map((item) => (
              <motion.button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`relative px-4 py-2 rounded-xl flex items-center gap-2 transition-all ${
                  currentView === item.id
                    ? 'text-elegant-charcoal'
                    : 'text-elegant-silver hover:text-elegant-charcoal'
                }`}
              >
                {currentView === item.id && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 bg-pastel-lavender/50 rounded-xl border border-accent-lavender/20"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative">{item.icon}</span>
                <span className="relative text-sm font-medium">{item.label}</span>
              </motion.button>
            ))}
          </nav>

          {/* Mobile menu */}
          <div className="sm:hidden flex items-center gap-2">
            {navItems.map((item) => (
              <motion.button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                whileTap={{ scale: 0.95 }}
                className={`p-2 rounded-xl transition-all ${
                  currentView === item.id
                    ? 'text-elegant-charcoal bg-pastel-lavender/50'
                    : 'text-elegant-silver'
                }`}
              >
                {item.icon}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
