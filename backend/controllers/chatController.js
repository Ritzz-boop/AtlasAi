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

  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return res.status(500).json({ success: false, message: 'GROQ_API_KEY is not configured' })
  }

  const groq = new Groq({ apiKey })

  const recentHistory = await ChatHistory.find({ userId: req.userId })
    .sort({ createdAt: -1 })
    .limit(8)
    .lean()

  const historyMessages = recentHistory
    .reverse()
    .map((h) => ({ role: h.role, content: h.content }))

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...historyMessages,
    { role: 'user', content: message.trim() },
  ]

  const completion = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages,
    temperature: 0.7,
    max_tokens: 1024,
  })

  const reply = completion.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.'

  await Promise.all([
    ChatHistory.create({ userId: req.userId, role: 'user', content: message.trim() }),
    ChatHistory.create({ userId: req.userId, role: 'assistant', content: reply }),
  ])

  res.json({ success: true, reply })
}
