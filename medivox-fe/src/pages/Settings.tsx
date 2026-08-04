import React, { useState } from 'react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

const LANGUAGES = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { id: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { id: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  { id: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { id: 'te', label: 'Telugu', native: 'తెలుగు' },
  { id: 'bn', label: 'Bengali', native: 'বাংলা' },
  { id: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { id: 'mr', label: 'Marathi', native: 'मराठी' },
]

export default function Settings() {
  const [activeLanguages, setActiveLanguages] = useState<Set<string>>(new Set(['en', 'hi', 'ta']))
  const [selectedAgent, setSelectedAgent] = useState('Follow-up - English')
  const [greeting, setGreeting] = useState('नमस्ते {patient_name}, Sunrise Polyclinic से आपके फॉलो-अप के बारे में।')
  const [systemPrompt, setSystemPrompt] = useState('आप {patient_name} से हिंदी में {reason} के बारे में बात कर रहे हैं। फ़ॉलो-अप ड्यू है यह समझाएँ, डॉक्टर के अगले स्लॉट सुझाएँ, और book_appointment से बुक करें। चिकित्सा सलाह न दें।')

  const dynamicAgents = React.useMemo(() => {
    const agents: string[] = []
    LANGUAGES.filter(l => activeLanguages.has(l.id)).forEach(lang => {
      agents.push(`Follow-up - ${lang.label}`)
      agents.push(`Consultation - ${lang.label}`)
    })
    return agents.length > 0 ? agents : ['No languages selected']
  }, [activeLanguages])

  React.useEffect(() => {
    if (!dynamicAgents.includes(selectedAgent) && dynamicAgents.length > 0) {
      setSelectedAgent(dynamicAgents[0])
    }
  }, [dynamicAgents, selectedAgent])

  const toggleLanguage = (id: string) => {
    const next = new Set(activeLanguages)
    if (next.has(id)) {
      next.delete(id)
    } else {
      next.add(id)
    }
    setActiveLanguages(next)
  }

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-slate-900">AI Settings</h2>
        <p className="text-sm text-slate-500">Languages and AI agent prompts.</p>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-900">Languages the AI speaks</h3>
        </div>
        <div className="flex flex-wrap gap-3">
          {LANGUAGES.map((lang) => {
            const isActive = activeLanguages.has(lang.id)
            return (
              <button
                key={lang.id}
                onClick={() => toggleLanguage(lang.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-colors ${
                  isActive 
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800' 
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                {lang.native} {lang.label}
              </button>
            )
          })}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-sm font-semibold text-slate-900 mb-6">AI agent prompts</h3>
        
        <div className="space-y-6 max-w-3xl">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Agent (purpose & language)</label>
            <select 
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
            >
              {dynamicAgents.map(agent => (
                <option key={agent} value={agent}>{agent}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">First greeting</label>
            <input 
              type="text"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium"
              value={greeting}
              onChange={(e) => setGreeting(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">System prompt</label>
            <textarea 
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm min-h-[120px] font-medium"
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
            />
          </div>
          
          <div className="flex">
            <Button variant="primary">Save prompt changes</Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
