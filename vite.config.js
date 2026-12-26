import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { blaVitePlugin } from 'bla-agents/bundler'
import Razorpay from 'razorpay'
import { defineConfig } from 'vite'

function readServerEnv() {
  const env = { ...process.env }
  const envPath = path.resolve(process.cwd(), '.env')
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (m) env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, '')
    }
  }
  return env
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', (chunk) => { raw += chunk })
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch (e) {
        reject(e)
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res, status, data) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(data))
}

function razorpayDevApiPlugin() {
  return {
    name: 'sweetix-razorpay-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/create-order', async (req, res, next) => {
        if (req.method !== 'POST') return next()
        try {
          const env = readServerEnv()
          const keyId = env.RAZORPAY_KEY_ID || ''
          const keySecret = env.RAZORPAY_KEY_SECRET || ''
          if (!keyId || !keySecret) {
            return sendJson(res, 401, { ok: false, error: 'Razorpay credentials missing in .env' })
          }
          const body = await readJsonBody(req)
          const amount = Math.round(Number(body?.amount || 0))
          const currency = String(body?.currency || 'INR').toUpperCase()
          const receipt = String(body?.receipt || `sw_${Date.now()}`).slice(0, 40)
          if (!Number.isFinite(amount) || amount < 100) {
            return sendJson(res, 400, { ok: false, error: 'Minimum order amount is 100 paise.' })
          }
          const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret })
          const order = await rzp.orders.create({ amount, currency, receipt })
          return sendJson(res, 200, {
            ok: true,
            order_id: order.id,
            amount: order.amount,
            currency: order.currency,
            key_id: keyId,
          })
        } catch (err) {
          const status = err?.statusCode === 401 ? 401 : 500
          return sendJson(res, status, {
            ok: false,
            error: err?.error?.description || err?.message || 'Razorpay order creation failed.',
          })
        }
      })

      server.middlewares.use('/api/verify-payment', async (req, res, next) => {
        if (req.method !== 'POST') return next()
        try {
          const env = readServerEnv()
          const keySecret = env.RAZORPAY_KEY_SECRET || ''
          if (!keySecret) {
            return sendJson(res, 401, { ok: false, error: 'Razorpay secret missing in .env' })
          }
          const body = await readJsonBody(req)
          const orderId = String(body?.razorpay_order_id || '').trim()
          const paymentId = String(body?.razorpay_payment_id || '').trim()
          const signature = String(body?.razorpay_signature || '').trim().toLowerCase()
          if (!orderId || !paymentId || !signature) {
            return sendJson(res, 400, { ok: false, error: 'Missing payment verification fields.' })
          }
          const expected = crypto
            .createHmac('sha256', keySecret)
            .update(`${orderId}|${paymentId}`)
            .digest('hex')
          const sigBuf = Buffer.from(signature, 'utf8')
          const expBuf = Buffer.from(expected, 'utf8')
          if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
            return sendJson(res, 400, { ok: false, verified: false, error: 'Invalid payment signature.' })
          }
          return sendJson(res, 200, {
            ok: true,
            verified: true,
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentId,
          })
        } catch {
          return sendJson(res, 500, { ok: false, error: 'Unable to verify payment signature.' })
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), 'src'),
    },
  },
  plugins: [
    razorpayDevApiPlugin(),
    react(),
    tailwindcss(),
    blaVitePlugin({
      intensity: 'balanced',
      honeySourceMap: true,
      failBuildOnError: true,
      exclude: /vendor-/i,
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase')) return 'vendor-firebase';
          if (id.includes('node_modules/@supabase')) return 'vendor-supabase';
          if (id.includes('node_modules/react')) return 'vendor-react';
          if (id.includes('node_modules/lucide-react')) return 'vendor-icons';
        },
      },
    },
  },
})
