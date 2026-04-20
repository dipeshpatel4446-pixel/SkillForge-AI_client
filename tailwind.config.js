module.exports = {
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#f0eeff',
          100: '#d9d4ff',
          200: '#b8aeff',
          300: '#9b8dff',
          400: '#8170ff',
          500: '#6c63ff',
          600: '#5548d9',
          700: '#3f35b3',
          800: '#2b238c',
          900: '#181366',
        },
        dark: {
          50:  '#8892b0',
          100: '#495670',
          200: '#2d3a56',
          300: '#1e2d4a',
          400: '#152040',
          500: '#0f1628',
          600: '#0a0f1e',
          700: '#060a14',
          800: '#030608',
          900: '#010204',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-brand': 'linear-gradient(135deg, #6c63ff, #ff6584)',
        'gradient-teal': 'linear-gradient(135deg, #43e8b0, #6c63ff)',
        'gradient-amber': 'linear-gradient(135deg, #ffd166, #ff6584)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'fade-in-up': 'fadeInUp 0.5s ease forwards',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      boxShadow: {
        'brand': '0 0 40px rgba(108, 99, 255, 0.3)',
        'brand-lg': '0 0 80px rgba(108, 99, 255, 0.4)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.3)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};