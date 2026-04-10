const path = require('node:path')
// Repo-root .env first, then server/.env (overrides)
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })
require('dotenv').config()

const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const rateLimit = require('express-rate-limit')

const authRoutes = require('./src/routes/auth')
const recommendRoutes = require('./src/routes/recommend')
const historyRoutes = require('./src/routes/history')

const app = express()

app.use(helmet())
app.use(
  cors({
    origin: true,
    credentials: false,
  }),
)
app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

app.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: true,
    legacyHeaders: false,
  }),
)

app.get('/', (req, res) =>
  res.json({
    ok: true,
    name: 'EzeTrip API',
    health: '/health',
    auth: '/auth/register | /auth/login',
  }),
)
app.get('/health', (req, res) => res.json({ ok: true }))
app.use('/auth', authRoutes)
app.use('/', historyRoutes)
app.use('/', recommendRoutes)

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500
  const message = err.expose ? err.message : 'Internal Server Error'
  res.status(status).json({ error: message })
})

// Prefer API_PORT so travel-app/.env stays in sync with Vite proxy (legacy PORT=5000 in server/.env won't desync).
const port = Number(process.env.API_PORT || process.env.PORT || 5001)
const host = process.env.HOST || '0.0.0.0'
app.listen(port, host, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://127.0.0.1:${port} (bound ${host})`)
})

