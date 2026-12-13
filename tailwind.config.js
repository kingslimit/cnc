export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#070e1a', 900: '#0b1524', 800: '#0f1b2d', 700: '#16263d', 600: '#1f3452' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,27,45,.04), 0 1px 3px rgba(15,27,45,.06)',
      },
      keyframes: {
        'fade-in': { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: { 'fade-in': 'fade-in .25s ease-out' },
    },
  },
  plugins: [],
};
