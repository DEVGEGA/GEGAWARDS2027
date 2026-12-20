import { defineConfig, mergeConfig } from 'vite'
import base from './vite.config.js'

// Local only: sends /api calls to the Laravel backend instead of the demo data.
export default defineConfig(async (env) => {
  const resolved = typeof base === 'function' ? await base(env) : base
  return mergeConfig(resolved, {
    server: { proxy: { '/api': { target: 'http://127.0.0.1:8000', changeOrigin: false } } },
  })
})