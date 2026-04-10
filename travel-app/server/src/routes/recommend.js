const express = require('express')
const auth = require('../middleware/auth')
const { generateRecommendations } = require('../services/ollama')
const { readData, uid, writeData } = require('../storage/db')

const router = express.Router()

router.post('/recommend', auth, async (req, res, next) => {
  try {
    const prefs = req.body?.prefs
    if (!prefs || typeof prefs !== 'object') return res.status(400).json({ error: 'Invalid prefs' })

    const recs = await generateRecommendations(prefs, { name: req.user.name, email: req.user.email })
    const results = Array.isArray(recs) ? recs.slice(0, 8) : []
    if (results.length === 0) return res.status(502).json({ error: 'AI returned empty recommendations' })

    const label = `${prefs.travelType || 'trip'} · ${prefs.destType || 'Global'} · ${prefs.month || 'Any'}`
    const entry = {
      id: uid('h'),
      userId: req.user.sub,
      label,
      count: results.length,
      prefs,
      results,
      ts: new Date().toLocaleString(),
      createdAt: new Date().toISOString(),
    }

    const db = await readData()
    db.history.unshift(entry)
    db.history = db.history.slice(0, 2000) // global cap
    await writeData(db)

    res.json({ historyId: entry.id, results })
  } catch (e) {
    next(e)
  }
})

module.exports = router

