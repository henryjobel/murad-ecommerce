/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: { colors: { ink:'#111111', beige:'#D8CCBC', beige2:'#CDBBA4', backdrop:'#F4F2EF', muted:'#6F6F6F', line:'#E6E1D9', sale:'#D64541' } } },
  plugins: []
};
