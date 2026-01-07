/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Elegant pastel theme
        'cream': {
          50: '#FFFCF9',
          100: '#FFF8F0',
          200: '#FFF1E6',
          300: '#FFE8D6',
          400: '#FFDCC4',
          500: '#FFD0B0',
        },
        'pastel': {
          rose: '#FFE4E6',
          blush: '#FEC5D4',
          peach: '#FFDAB9',
          lavender: '#E6E6FA',
          lilac: '#DCD0FF',
          sage: '#D4E9D7',
          mint: '#C7F0D8',
          sky: '#BFECFF',
          periwinkle: '#C5D5FF',
        },
        'accent': {
          rose: '#E8909C',
          mauve: '#C9A7C4',
          lavender: '#9B8FC2',
          sage: '#8CB896',
          sky: '#7EB8D8',
          coral: '#F0A08C',
        },
        'elegant': {
          charcoal: '#3D3D3D',
          slate: '#5C5C5C',
          silver: '#8B8B8B',
          pearl: '#E8E4E0',
        },
        'emotion': {
          happy: '#FFD59A',
          sad: '#B8C5E6',
          angry: '#FFB5B5',
          relaxed: '#B8E6C4',
          anxious: '#D4B8E6',
          excited: '#FFCBA8',
          melancholic: '#C4C4D8',
          motivated: '#A8E6CF',
          peaceful: '#C5E8F0',
          stressed: '#FFB8B8',
          nostalgic: '#FFE4B5',
          focused: '#B8D4E6',
        }
      },
      fontFamily: {
        'display': ['Cormorant Garamond', 'Playfair Display', 'Georgia', 'serif'],
        'body': ['Nunito', 'Quicksand', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-pastel': 'linear-gradient(135deg, #FFF1E6 0%, #E6E6FA 50%, #D4E9D7 100%)',
        'gradient-blush': 'linear-gradient(135deg, #FFE4E6 0%, #E6E6FA 100%)',
        'gradient-mesh': 'radial-gradient(at 40% 20%, rgba(230,230,250,0.5) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(191,236,255,0.4) 0px, transparent 50%), radial-gradient(at 0% 50%, rgba(255,228,230,0.4) 0px, transparent 50%), radial-gradient(at 80% 80%, rgba(212,233,215,0.4) 0px, transparent 50%)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 8s ease-in-out infinite',
        'glow': 'glow 3s ease-in-out infinite alternate',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 15px rgba(200, 180, 220, 0.2)' },
          '100%': { boxShadow: '0 0 30px rgba(200, 180, 220, 0.4)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(0, 0, 0, 0.05)',
        'elegant': '0 8px 30px rgba(0, 0, 0, 0.08)',
        'dreamy': '0 10px 40px rgba(200, 180, 220, 0.15)',
      }
    },
  },
  plugins: [],
}
