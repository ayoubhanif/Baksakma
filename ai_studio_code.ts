import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // This is required for GitHub Pages deployment
  base: '/boksakma/', 
  plugins: [react()],
})