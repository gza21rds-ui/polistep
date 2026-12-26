import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function createStaticHtmlRewritePlugin() {
  const attachMiddleware = (server, baseDir) => {
    const resolvedBase = path.resolve(baseDir)
    server.middlewares.use((req, _res, next) => {
      if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
        next()
        return
      }
      const qIndex = req.url.indexOf('?')
      const rawPath = qIndex >= 0 ? req.url.slice(0, qIndex) : req.url
      const search = qIndex >= 0 ? req.url.slice(qIndex) : ''

      if (
        rawPath === '/' ||
        rawPath.startsWith('/@') ||
        rawPath.startsWith('/src/') ||
        rawPath.startsWith('/node_modules/') ||
        rawPath.startsWith('/assets/')
      ) {
        next()
        return
      }

      let decodedPath = rawPath
      try {
        decodedPath = decodeURIComponent(rawPath)
      } catch {
        next()
        return
      }

      if (decodedPath.includes('\0') || decodedPath.includes('..')) {
        next()
        return
      }

      const relPath = decodedPath.replace(/^\/+/, '')
      if (!relPath) {
        next()
        return
      }

      const candidates = decodedPath.endsWith('/')
        ? [`${relPath}index.html`]
        : !path.posix.extname(decodedPath)
          ? [`${relPath}.html`, `${relPath}/index.html`]
          : []

      for (const candidate of candidates) {
        const fullPath = path.resolve(resolvedBase, candidate)
        if (!fullPath.startsWith(resolvedBase + path.sep)) continue
        try {
          if (fs.statSync(fullPath).isFile()) {
            req.url = `/${candidate}${search}`
            break
          }
        } catch {
          // file does not exist
        }
      }
      next()
    })
  }

  return {
    name: 'static-html-rewrite',
    configureServer(server) {
      attachMiddleware(server, server.config.publicDir)
    },
    configurePreviewServer(server) {
      const outDir = path.resolve(server.config.root, server.config.build.outDir)
      attachMiddleware(server, outDir)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), createStaticHtmlRewritePlugin()],
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
      mangle: {
        toplevel: true, // 更なる変数名の短縮化・難読化
      }
    }
  }
})
