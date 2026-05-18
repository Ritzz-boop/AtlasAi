import axios from 'axios'
import ChatHistory from '../models/ChatHistory.js'

const SYSTEM_PROMPT = `You are TravelJournal AI, a friendly and knowledgeable travel assistant.
Help users with destination recommendations, itineraries, packing tips, local customs, budgets, and travel planning.
Keep answers concise, practical, and enthusiastic about travel. Stay focused on travel-related topics.`

export const chat = async (req, res) => {
  const { message } = req.body
  if (!message?.trim()) {
    return res.status(400).json({ success: false, message: 'message is required' })
  }

  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    return res.status(500).json({ success: false, message: 'OPENROUTER_API_KEY is not configured' })
  }

  const recentHistory = await ChatHistory.find({ clerkId: req.clerkId })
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

  const { data } = await axios.post(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      model: 'meta-llama/llama-3.1-8b-instruct:free',
      messages,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:5173',
        'X-Title': 'TravelJournal',
      },
    }
  )

  const reply = data.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.'

  await Promise.all([
    ChatHistory.create({ clerkId: req.clerkId, role: 'user', content: message.trim() }),
    ChatHistory.create({ clerkId: req.clerkId, role: 'assistant', content: reply }),
  ])

  res.json({ success: true, reply })
}
