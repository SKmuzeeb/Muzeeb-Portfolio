import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // three.js loads on its own after the page text, only on the home page.
  build: { chunkSizeWarningLimit: 800 },
})
