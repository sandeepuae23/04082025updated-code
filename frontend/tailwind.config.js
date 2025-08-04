/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#3B82F6",
        secondary: "#64748B",
        accent: "#10B981",
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
  safelist: [
    // Include dynamic color classes for transformations
    'bg-blue-50', 'border-blue-200', 'text-blue-900', 'text-blue-600',
    'bg-green-50', 'border-green-200', 'text-green-900', 'text-green-600',
    'bg-purple-50', 'border-purple-200', 'text-purple-900', 'text-purple-600',
    'bg-orange-50', 'border-orange-200', 'text-orange-900', 'text-orange-600',
    'bg-red-50', 'border-red-200', 'text-red-900', 'text-red-600',
    'bg-gray-50', 'border-gray-200', 'text-gray-900', 'text-gray-600',
    'bg-indigo-50', 'border-indigo-200', 'text-indigo-900', 'text-indigo-600',
    'bg-yellow-50', 'border-yellow-200', 'text-yellow-900', 'text-yellow-600',
    'bg-pink-50', 'border-pink-200', 'text-pink-900', 'text-pink-600',
  ]
}