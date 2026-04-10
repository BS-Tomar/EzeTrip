const { spawn } = require('node:child_process')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const serverCwd = path.join(root, 'server')
const clientCwd = path.join(root, 'client')

function loadEnvFile(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8')
    for (const line of raw.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const idx = trimmed.indexOf('=')
      if (idx === -1) continue
      const key = trimmed.slice(0, idx).trim()
      let val = trimmed.slice(idx + 1).trim()
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1)
      }
      if (process.env[key] === undefined) process.env[key] = val
    }
  } catch {
    // missing file is OK
  }
}

// Only read repo-root .env here (do not load server/.env — a legacy PORT=5000 there
// would make the Vite proxy point at the wrong port while the server still binds elsewhere).
loadEnvFile(path.join(root, '.env'))

const apiPort = String(process.env.API_PORT || process.env.PORT || '5001')

function spawnNpmDev(cwd) {
  const cmd = process.platform === 'win32' ? 'npm.cmd' : 'npm'
  return spawn(cmd, ['run', 'dev'], {
    cwd,
    stdio: 'inherit',
    shell: false,
    env: { ...process.env, API_PORT: apiPort, PORT: apiPort },
  })
}

function waitForHealth(port, { attempts = 60, intervalMs = 500 } = {}) {
  return new Promise((resolve, reject) => {
    let n = 0
    const ping = () => {
      const req = http.get(`http://127.0.0.1:${port}/health`, (res) => {
        res.resume()
        if (res.statusCode === 200) return resolve()
        fail()
      })
      req.on('error', fail)
      req.setTimeout(2500, () => {
        req.destroy()
        fail()
      })
    }
    const fail = () => {
      n += 1
      if (n >= attempts) {
        return reject(
          new Error(
            `API did not become ready on http://127.0.0.1:${port}/health after ${attempts} tries. Check server logs.`,
          ),
        )
      }
      setTimeout(ping, intervalMs)
    }
    ping()
  })
}

async function main() {
  // eslint-disable-next-line no-console
  console.log(`[dev] Starting API on port ${apiPort}, then Vite…`)

  const server = spawnNpmDev(serverCwd)
  server.on('exit', (code, signal) => {
    if (signal) process.exit(1)
    if (typeof code === 'number' && code !== 0) process.exit(code)
  })

  try {
    await waitForHealth(apiPort)
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e.message)
    try {
      server.kill('SIGTERM')
    } catch {}
    process.exit(1)
  }

  const client = spawnNpmDev(clientCwd)
  client.on('exit', (code, signal) => {
    if (signal) process.exit(1)
    if (typeof code === 'number' && code !== 0) process.exit(code)
  })

  function shutdown() {
    try {
      server.kill('SIGTERM')
    } catch {}
    try {
      client.kill('SIGTERM')
    } catch {}
  }

  process.on('SIGINT', () => {
    shutdown()
    process.exit(0)
  })
  process.on('SIGTERM', () => {
    shutdown()
    process.exit(0)
  })
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e)
  process.exit(1)
})
