const fs = require('node:fs/promises')
const path = require('node:path')

const defaultData = { users: [], history: [] }

// Serialized writes; recover after failures so one bad write doesn't break all later requests.
let writeChain = Promise.resolve()

function dataFilePath() {
  const p = process.env.DATA_FILE || path.join(__dirname, '../../data/data.json')
  return path.resolve(p)
}

async function ensureFile() {
  const p = dataFilePath()
  await fs.mkdir(path.dirname(p), { recursive: true })
  try {
    await fs.access(p)
  } catch {
    await fs.writeFile(p, JSON.stringify(defaultData, null, 2), 'utf8')
  }
  return p
}

async function readData() {
  const p = await ensureFile()
  const raw = await fs.readFile(p, 'utf8')
  try {
    const parsed = JSON.parse(raw)
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
    }
  } catch {
    return { ...defaultData }
  }
}

async function writeData(next) {
  const p = await ensureFile()
  writeChain = writeChain.catch(() => {}).then(() => fs.writeFile(p, JSON.stringify(next, null, 2), 'utf8'))
  return writeChain
}

function uid(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`
}

module.exports = { readData, writeData, uid }

