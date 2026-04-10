const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { readData, uid, writeData } = require('../storage/db')

const router = express.Router()

function sign(user) {
  const secret = process.env.JWT_SECRET || 'dev_secret'
  return jwt.sign({ sub: user.id, email: user.email, name: user.name }, secret, { expiresIn: '7d' })
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {}
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' })

    const db = await readData()
    const exists = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase())
    if (exists) return res.status(409).json({ error: 'Email already registered' })

    const password_hash = await bcrypt.hash(password, 10)
    const user = { id: uid('u'), name, email, password_hash, created_at: new Date().toISOString() }
    db.users.push(user)
    await writeData(db)

    const token = sign(user)
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } })
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[POST /auth/register]', e)
    next(e)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {}
    if (!email || !password) return res.status(400).json({ error: 'All fields required' })

    const db = await readData()
    const user = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase())
    if (!user) return res.status(401).json({ error: 'Invalid email or password' })

    const ok = await bcrypt.compare(password, user.password_hash)
    if (!ok) return res.status(401).json({ error: 'Invalid email or password' })

    const token = sign(user)
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } })
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[POST /auth/login]', e)
    next(e)
  }
})

module.exports = router

