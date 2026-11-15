import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // Tailwind CSS import

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // Tailwind CSS plugin
  ],
})
