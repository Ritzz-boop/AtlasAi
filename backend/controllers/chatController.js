import Groq from 'groq-sdk'
import ChatHistory from '../models/ChatHistory.js'

const SYSTEM_PROMPT = `You are TravelJournal AI, a friendly and knowledgeable travel assistant.
Help users with destination recommendations, itineraries, packing tips, local customs, budgets, and travel planning.
Keep answers concise, practical, and enthusiastic about travel. Stay focused on travel-related topics.`

export const chat = async (req, res) => {
  const { message } = req.body
  if (!message?.trim()) {
    return res.status(400).json({ success: false, message: 'message is required' })
  }

  const apiKey = process.env.GROQ_API_KEY?.trim()
  if (!apiKey) {
    return res.status(500).json({
      success: false,
      message: 'GROQ_API_KEY is missing. Add it to backend/.env',
    })
  }

  try {
    const groq = new Groq({ apiKey })

    const recentHistory = await ChatHistory.find({ userId: req.dbUser._id })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean()

    const historyMessages = recentHistory
      .reverse()
      .map((h) => ({ role: h.role, content: h.content }))

    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...historyMessages,
        { role: 'user', content: message.trim() },
      ],
      temperature: 0.7,
      max_tokens: 1024,
    })

    const reply =
      completion.choices?.[0]?.message?.content?.trim() ||
      'Sorry, I could not generate a response.'

    await Promise.all([
      ChatHistory.create({ userId: req.dbUser._id, role: 'user', content: message.trim() }),
      ChatHistory.create({ userId: req.dbUser._id, role: 'assistant', content: reply }),
    ])

    res.json({ success: true, reply })
  } catch (err) {
    console.error('Groq chat error:', err.message)
    const status = err.status || 500
    const msg =
      err.message?.includes('api key') || err.message?.includes('API key')
        ? 'Invalid Groq API key. Check GROQ_API_KEY in backend/.env'
        : err.message || 'AI chat failed. Please try again.'

    res.status(status >= 400 && status < 600 ? status : 500).json({
      success: false,
      message: msg,
    })
  }
}
