import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
    host: true,
  },
  preview: {
    port: 4174,
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'motion-vendor': ['framer-motion'],
          'data-vendor': [
            '@tanstack/react-query',
            'axios',
            'zustand',
            'zod',
            'react-hook-form',
            '@hookform/resolvers',
          ],
          'icons-vendor': ['lucide-react'],
        },
      },
    },
  },
});