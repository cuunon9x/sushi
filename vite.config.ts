import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// SUSHI VERSE React — project site under https://cuunon9x.github.io/sushi/
// base MUST be '/sushi/' (leading and trailing slash). base '/' is only
// correct for a user site (cuunon9x.github.io) or a custom domain.
export default defineConfig({
  plugins: [react()],
  base: '/sushi/',
})
