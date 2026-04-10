const express = require('express')
const auth = require('../middleware/auth')
const { readData } = require('../storage/db')

const router = express.Router()

router.get('/history', auth, async (req, res, next) => {
  try {
    const db = await readData()
    const items = db.history
      .filter((h) => h.userId === req.user.sub)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .map((h) => ({
        id: h.id,
        label: h.label,
        ts: h.ts,
        count: h.count,
        createdAt: h.createdAt,
      }))
    res.json({ items })
  } catch (e) {
    next(e)
  }
})

router.get('/history/:id', auth, async (req, res, next) => {
  try {
    const db = await readData()
    const item = db.history.find((h) => h.id === req.params.id && h.userId === req.user.sub)
    if (!item) return res.status(404).json({ error: 'Not found' })
    res.json({ id: item.id, prefs: item.prefs, results: item.results, label: item.label, ts: item.ts })
  } catch (e) {
    next(e)
  }
})

module.exports = router

