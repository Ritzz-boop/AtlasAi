import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Upload, Image, MapPin, Globe, Cloud, DollarSign, Clock, Tag,
  X, CheckCircle, Sparkles, ChevronDown, AlertCircle,
} from 'lucide-react'
import PageTransition from '../components/PageTransition'
import { postsApi } from '../lib/api'

const InputField = ({ label, icon: Icon, ...props }) => (
  <div className="space-y-1.5">
    <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
      <Icon size={12} className="text-teal-500" />
      {label}
    </label>
    <input className="input-field text-sm" {...props} />
  </div>
)

const CATEGORIES = ['Adventure', 'Luxury', 'Mountains', 'Beach', 'Solo Travel', 'Nature', 'City']

export default function CreatePost() {
  const [dragOver, setDragOver] = useState(false)
  const [preview, setPreview] = useState(null)
  const [imageData, setImageData] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [tags, setTags] = useState([])
  const [tagInput, setTagInput] = useState('')
  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    country: '',
    category: 'Adventure',
    weather: '',
    budget: '',
    duration: '',
    imageUrl: '',
  })
  const fileRef = useRef()

  const handleFile = (file) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreview(e.target.result)
        setImageData(e.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleTagKey = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault()
      const newTag = tagInput.trim().startsWith('#') ? tagInput.trim() : `#${tagInput.trim()}`
      if (!tags.includes(newTag)) setTags([...tags, newTag])
      setTagInput('')
    }
    if (e.key === 'Backspace' && !tagInput && tags.length) {
      setTags(tags.slice(0, -1))
    }
  }

  const handleSubmit = async () => {
    const image = imageData || form.imageUrl
    if (!image || !form.title.trim() || !form.description.trim() || !form.location.trim()) return

    setSubmitting(true)
    setError(null)

    try {
      await postsApi.create({
        title: form.title,
        description: form.description,
        location: form.location,
        country: form.country,
        image,
        category: form.category,
        tags,
        weather: form.weather,
        budget: form.budget,
        duration: form.duration,
      })
      setSubmitted(true)
      setPreview(null)
      setImageData('')
      setForm({
        title: '',
        description: '',
        location: '',
        country: '',
        category: 'Adventure',
        weather: '',
        budget: '',
        duration: '',
        imageUrl: '',
      })
      setTags([])
      setTimeout(() => setSubmitted(false), 4000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish post')
    } finally {
      setSubmitting(false)
    }
  }

  const image = imageData || form.imageUrl
  const isValid = image && form.title.trim() && form.description.trim() && form.location.trim()

  return (
    <PageTransition>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <p className="section-label">Share Your Story</p>
          <h1 className="font-display text-3xl font-semibold text-gray-900 dark:text-white mb-2">
            Create a Post
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Share your travel experience with the world
          </p>
        </div>

        <AnimatePresence>
          {submitted && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 flex items-center gap-3 p-4 bg-teal-50 dark:bg-teal-500/10 rounded-2xl border border-teal-200 dark:border-teal-500/30"
            >
              <CheckCircle size={20} className="text-teal-500 flex-shrink-0" />
              <div>
                <p className="font-semibold text-teal-700 dark:text-teal-300 text-sm">Post published!</p>
                <p className="text-xs text-teal-600/70">Your adventure is now live on TravelJournal.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div className="mb-6 flex items-center gap-2 p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 text-sm">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <div className="space-y-6">
          <InputField
            label="Title *"
            icon={Sparkles}
            placeholder="e.g. Sunrise over Santorini"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <Sparkles size={12} className="text-teal-500" />
              Description *
            </label>
            <textarea
              placeholder="Tell the story behind this moment..."
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field resize-none text-sm leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <Image size={12} className="text-teal-500" />
              Travel Photo *
            </label>
            {!preview ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
                className={`relative cursor-pointer rounded-3xl border-2 border-dashed p-12 text-center transition-all ${
                  dragOver ? 'border-teal-400 bg-teal-50/50' : 'border-gray-200 dark:border-white/15 hover:border-teal-300'
                }`}
              >
                <Upload size={28} className="mx-auto text-gray-400 mb-3" />
                <p className="text-sm text-gray-500">Drop photo or click to browse</p>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />
              </div>
            ) : (
              <div className="relative rounded-3xl overflow-hidden">
                <img src={preview} alt="Preview" className="w-full max-h-80 object-cover" />
                <button type="button" onClick={() => { setPreview(null); setImageData('') }} className="absolute top-3 right-3 w-9 h-9 bg-black/60 rounded-full flex items-center justify-center text-white">
                  <X size={16} />
                </button>
              </div>
            )}
            <InputField
              label="Or image URL"
              icon={Image}
              placeholder="https://..."
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputField label="Location *" icon={MapPin} placeholder="Oia, Santorini" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <InputField label="Country" icon={Globe} placeholder="Greece" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <Tag size={12} className="text-teal-500" />
              Category
            </label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field text-sm">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputField label="Weather" icon={Cloud} placeholder="☀️ 26°C" value={form.weather} onChange={(e) => setForm({ ...form, weather: e.target.value })} />
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                <DollarSign size={12} className="text-teal-500" />
                Budget
              </label>
              <select value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="input-field text-sm">
                <option value="">Select</option>
                <option value="$">$</option>
                <option value="$$">$$</option>
                <option value="$$$">$$$</option>
                <option value="$$$$">$$$$</option>
              </select>
            </div>
          </div>

          <InputField label="Duration" icon={Clock} placeholder="7 days" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <Tag size={12} className="text-teal-500" />
              Tags
            </label>
            <div className="input-field flex flex-wrap gap-2 min-h-[48px] items-center">
              {tags.map((tag) => (
                <span key={tag} className="flex items-center gap-1 text-xs text-teal-600 bg-teal-50 dark:bg-teal-500/15 px-2.5 py-1 rounded-full">
                  {tag}
                  <button type="button" onClick={() => setTags(tags.filter((t) => t !== tag))}><X size={11} /></button>
                </span>
              ))}
              <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={handleTagKey} placeholder="Add tag..." className="flex-1 min-w-20 bg-transparent outline-none text-sm" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setPreview(null); setImageData(''); setForm({ title: '', description: '', location: '', country: '', category: 'Adventure', weather: '', budget: '', duration: '', imageUrl: '' }); setTags([]) }} className="btn-ghost flex-1 border border-gray-200 dark:border-white/10">
              Clear
            </button>
            <button type="button" onClick={handleSubmit} disabled={!isValid || submitting} className={`btn-primary flex-1 flex items-center justify-center gap-2 ${!isValid || submitting ? 'opacity-50 cursor-not-allowed' : ''}`}>
              <Sparkles size={16} />
              {submitting ? 'Publishing...' : 'Publish Post'}
            </button>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
