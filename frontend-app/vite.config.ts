import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // @maptiler/sdk (loaded only for weather layers) ships its own MapLibre copy; share the app's
    // instead so a weather layer doesn't download a second ~940 KB map engine.
    dedupe: ['maplibre-gl'],
  },
})
