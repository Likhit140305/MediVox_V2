import React, { useState, useEffect } from 'react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { api } from '../lib/api'
import { useUIStore } from '../store/uistore'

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

const PURPOSES = ['Follow-up', 'Consultation']

interface AgentConfig {
  id?: number
  purpose: string
  language: string
  first_greeting: string
  system_prompt: string
  is_active: boolean
}

export default function Settings() {
  const [configs, setConfigs] = useState<AgentConfig[]>([])
  const [activeLanguages, setActiveLanguages] = useState<Set<string>>(new Set(['en']))
  const [selectedAgentKey, setSelectedAgentKey] = useState<string>('Follow-up:en')
  
  const [greeting, setGreeting] = useState('')
  const [systemPrompt, setSystemPrompt] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  
  const { addToast } = useUIStore()

  useEffect(() => {
    fetchConfigs()
  }, [])

  const fetchConfigs = async () => {
    try {
      const res = await api.get('/ai/agent-configurations/', { params: { page_size: 100 } })
      const data: AgentConfig[] = res.data.results || res.data
      setConfigs(data)
      
      const langs = new Set<string>()
      data.forEach(c => {
        if (c.is_active) langs.add(c.language)
      })
      if (langs.size > 0) setActiveLanguages(langs)
    } catch (err) {
      console.error(err)
      addToast('Failed to load AI configurations.', 'error')
    }
  }

  // Generate the active agents dropdown based on selected languages
  const dynamicAgents = React.useMemo(() => {
    const agents: { key: string, label: string, purpose: string, langId: string }[] = []
    LANGUAGES.filter(l => activeLanguages.has(l.id)).forEach(lang => {
      PURPOSES.forEach(purpose => {
        agents.push({
          key: `${purpose}:${lang.id}`,
          label: `${purpose} - ${lang.label}`,
          purpose,
          langId: lang.id
        })
      })
    })
    return agents
  }, [activeLanguages])

  // When dropdown changes, load the matching config text
  useEffect(() => {
    if (dynamicAgents.length > 0) {
      if (!dynamicAgents.find(a => a.key === selectedAgentKey)) {
        setSelectedAgentKey(dynamicAgents[0].key)
      }
    }
  }, [dynamicAgents, selectedAgentKey])

  useEffect(() => {
    const [purpose, langId] = selectedAgentKey.split(':')
    const match = configs.find(c => c.purpose === purpose && c.language === langId)
    
    if (match) {
      setGreeting(match.first_greeting)
      setSystemPrompt(match.system_prompt)
    } else {
      setGreeting('')
      setSystemPrompt('')
    }
  }, [selectedAgentKey, configs])

  const toggleLanguage = async (langId: string) => {
    const next = new Set(activeLanguages)
    const isActivating = !next.has(langId)
    
    if (isActivating) next.add(langId)
    else next.delete(langId)
    
    setActiveLanguages(next)

    // For simplicity, we create default empty configs for a newly activated language 
    // or deactivate them if removed. We patch/post to backend immediately.
    try {
      const promises = PURPOSES.map(async purpose => {
        const existing = configs.find(c => c.purpose === purpose && c.language === langId)
        if (existing && existing.id) {
          // patch is_active
          return api.patch(`/ai/agent-configurations/${existing.id}/`, { is_active: isActivating })
        } else if (isActivating) {
          // create new
          return api.post(`/ai/agent-configurations/`, {
            purpose,
            language: langId,
            first_greeting: `Hello from ${purpose} bot`,
            system_prompt: `You are a ${purpose} assistant.`,
            is_active: true
          })
        }
      })
      await Promise.all(promises)
      await fetchConfigs()
      addToast(`Language ${isActivating ? 'activated' : 'deactivated'}.`, 'success')
    } catch (err) {
      console.error(err)
      addToast('Failed to update language settings.', 'error')
    }
  }

  const handleSavePrompt = async () => {
    const [purpose, langId] = selectedAgentKey.split(':')
    const existing = configs.find(c => c.purpose === purpose && c.language === langId)
    
    setIsSaving(true)
    try {
      if (existing && existing.id) {
        await api.patch(`/ai/agent-configurations/${existing.id}/`, {
          first_greeting: greeting,
          system_prompt: systemPrompt,
          is_active: true
        })
      } else {
        await api.post(`/ai/agent-configurations/`, {
          purpose,
          language: langId,
          first_greeting: greeting,
          system_prompt: systemPrompt,
          is_active: true
        })
      }
      addToast('Prompt changes saved.', 'success')
      await fetchConfigs()
    } catch (err) {
      console.error(err)
      addToast('Failed to save prompt changes.', 'error')
    } finally {
      setIsSaving(false)
    }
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
              value={selectedAgentKey}
              onChange={(e) => setSelectedAgentKey(e.target.value)}
            >
              {dynamicAgents.length === 0 ? (
                <option value="">No languages selected</option>
              ) : (
                dynamicAgents.map(agent => (
                  <option key={agent.key} value={agent.key}>{agent.label}</option>
                ))
              )}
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
            <Button variant="default" onClick={handleSavePrompt} disabled={isSaving || dynamicAgents.length === 0}>
              {isSaving ? 'Saving...' : 'Save prompt changes'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
