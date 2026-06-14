import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/quaternion-studio/',
  plugins: [react()],
  // @ts-ignore — vitest injects 'test' at runtime, not in vite's types
  test: {
    environment: 'node',
  },
})
