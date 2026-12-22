import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// For GitHub Pages, set base to '/<repo-name>/' here.
export default defineConfig({
  plugins: [react()],
})
