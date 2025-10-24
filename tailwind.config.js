export default {
  //  // content: ['./app.vue', './components/**/*.{vue,ts}', './pages/**/*.{vue,ts}'],
  // content: ['./app/**/*.{vue,ts,js}'],
  darkMode: 'class',
  content: [
    './app/app.vue',
    './app/components/**/*.{vue,ts}',
    './app/layouts/**/*.{vue,ts}',
    './app/pages/**/*.{vue,ts}',
    './app/assets/css/**/*.{css}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb', // base blue-500
        secondary: '#64748b', // slate-500
        accent: '#f59e0b', // amber-500
        surface: '#f9fafb', // light bg
        dark: '#0f172a', // dark bg
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      borderRadius: {
        xl: '1rem',
      },
      boxShadow: {
        soft: '0 2px 10px rgba(0,0,0,0.04)',
      },
    },
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1.5rem',
        lg: '2rem',
      },
    },
    screens: {
      sm: '640px', // планшеты
      md: '768px', // небольшие ноутбуки
      lg: '1024px', // десктопы
      xl: '1280px',
    },
  },
  plugins: [],
}
