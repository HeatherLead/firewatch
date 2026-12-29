import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function localApiContactPlugin(): Plugin {
  return {
    name: 'local-api-contact',
    configureServer(server) {
      server.middlewares.use('/api/contact', async (req, res) => {
        const env = loadEnv(server.config.mode, process.cwd(), '')
        for (const key of ['RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL']) {
          if (env[key] !== undefined) process.env[key] = env[key]
        }

        const chunks: Buffer[] = []
        for await (const chunk of req) {
          chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
        }
        const raw = Buffer.concat(chunks).toString('utf8')
        let body: Record<string, unknown> = {}
        if (raw.trim()) {
          try {
            body = JSON.parse(raw) as Record<string, unknown>
          } catch {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'Invalid JSON body.' }))
            return
          }
        }

        const mod = (await server.ssrLoadModule('/api/contact.ts')) as {
          default: (
            apiReq: { method?: string; headers?: Record<string, string | string[] | undefined>; body?: Record<string, unknown> },
            apiRes: { status: (code: number) => unknown; json: (payload: Record<string, unknown>) => void },
          ) => Promise<void>
        }

        const apiRes = {
          status(code: number) {
            res.statusCode = code
            return apiRes
          },
          json(payload: Record<string, unknown>) {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(payload))
          },
        }

        await mod.default({ method: req.method, headers: req.headers, body }, apiRes)
      })
    },
  }
}

/** Link previews need full image addresses. Vercel gives the live domain at build time. */
function absoluteShareImagePlugin(): Plugin {
  const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL
  return {
    name: 'absolute-share-image',
    transformIndexHtml: (html) => (domain ? html.replace('content="/og.jpg"', `content="https://${domain}/og.jpg"`) : html),
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiContactPlugin(), absoluteShareImagePlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  assetsInclude: ['**/*.glb', '**/*.gltf', '**/*.hdr'],
})
