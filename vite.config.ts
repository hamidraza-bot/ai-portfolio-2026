import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // The lazy three.js chunk is intentionally large and excluded from
    // the initial-JS budget (spec §10); raising the limit keeps the
    // build warning-free without hiding real regressions in app code.
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      onwarn(warning, defaultHandler) {
        // onnxruntime-web (inside the lazy transformers chunk) ships a
        // direct-eval call in its minified bundle. It is third-party
        // code we cannot patch; the warning is filtered so real
        // warnings in our code stay visible. Runtime CSP keeps
        // 'unsafe-eval' OFF (see vercel.json) — the wasm path only
        // needs 'wasm-unsafe-eval'.
        if (warning.code === 'EVAL') return
        defaultHandler(warning)
      },
    },
  },
})
