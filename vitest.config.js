
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.js',

    clearMocks: true,
    restoreMocks: true,

    include: ['tests/**/*.{test,spec}.{js,jsx}'],
  },
})
