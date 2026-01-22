/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Status colors for tasks as per requirement
        'status-pending': '#9CA3AF',      // Gray
        'status-in-progress': '#3B82F6',  // Blue
        'status-completed': '#10B981',    // Green
        'status-blocked': '#EF4444',      // Red
      }
    },
  },
  plugins: [],
}
