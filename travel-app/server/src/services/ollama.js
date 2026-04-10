const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3'

function buildPrompt(prefs, user) {
  const interests = Array.isArray(prefs.interests) ? prefs.interests : []
  const specials = Array.isArray(prefs.specials) ? prefs.specials : []

  return `You are an expert AI travel recommendation engine.
Return ONLY valid JSON (no markdown, no commentary, no trailing text).

Generate exactly 8 personalized destinations based on the traveler profile below.
Sort by match_score descending.

TRAVELER PROFILE (may contain ids; still personalize):
- Name: ${user?.name || 'Traveler'}
- Destination Preference: ${prefs.destType}
- Budget: ${prefs.budget}
- Travelers: ${prefs.travelers}, Age Group: ${prefs.ageGroup}
- Duration: ${prefs.duration}
- Travel Month/Season: ${prefs.month}
- Interests: ${interests.join(', ')}
- Comfort: ${prefs.comfort}
- Travel Type: ${prefs.travelType}
- Purpose: ${prefs.purpose}
- Special requirements: ${specials.join(', ')}
- Extra notes: ${prefs.extra || ''}

OUTPUT SCHEMA:
Return a JSON array with 8 objects. Each object MUST contain:
- city (string)
- country (string)
- region (string)
- emoji (string)
- bg_gradient (string, CSS linear-gradient)
- budget_category ("budget"|"medium"|"luxury") must align with user's budget
- avg_cost_usd (number)
- avg_cost_inr (number)
- rating (number, 0-5)
- tags (array of strings)
- best_for (array of strings)
- best_season (string)
- match_score (number 0-100)
- highlights (array of strings)
- why_recommended (string; must reference user's interests/travel type/purpose)

IMPORTANT:
- Output MUST be strictly JSON (start with '[' and end with ']')
- Do not include any keys other than those listed.
`
}

function extractJSONArray(text) {
  if (!text) return null
  const start = text.indexOf('[')
  const end = text.lastIndexOf(']')
  if (start === -1 || end === -1 || end <= start) return null
  return text.slice(start, end + 1)
}

async function callOllamaGenerate({ prompt, signal }) {
  const res = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
    }),
    signal,
  })

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const msg = data?.error || `Ollama error (${res.status})`
    const err = new Error(msg)
    err.status = 502
    throw err
  }
  return data?.response || ''
}

async function generateRecommendations(prefs, user) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 170_000)

  try {
    const prompt = buildPrompt(prefs, user)
    const raw = await callOllamaGenerate({ prompt, signal: controller.signal })

    // Attempt 1: direct parse
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    } catch {
      // continue
    }

    // Attempt 2: extract JSON array substring
    const extracted = extractJSONArray(raw)
    if (extracted) {
      try {
        const parsed = JSON.parse(extracted)
        if (Array.isArray(parsed)) return parsed
      } catch {
        // continue
      }
    }

    // Attempt 3: ask model to repair its own output into strict JSON
    const repairPrompt = `Fix the following into STRICT valid JSON only (no markdown). Output ONLY the JSON array.

INPUT:
${raw}`
    const repaired = await callOllamaGenerate({ prompt: repairPrompt, signal: controller.signal })
    const extracted2 = extractJSONArray(repaired) || repaired
    const parsed2 = JSON.parse(extracted2)
    if (!Array.isArray(parsed2)) throw new Error('Model did not return a JSON array')
    return parsed2
  } catch (e) {
    if (e?.name === 'AbortError') {
      const err = new Error('Ollama timed out. Please try again.')
      err.status = 504
      throw err
    }
    const err = new Error(e?.message || 'Failed to generate recommendations')
    err.status = e?.status || 502
    throw err
  } finally {
    clearTimeout(timeout)
  }
}

module.exports = { generateRecommendations }

