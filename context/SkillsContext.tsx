import { isLive, onModeChange } from '@/lib/backend'
import { LOCAL_SKILLS } from '@/lib/skillCatalog'
import { type SkillRow, skillColorForSlug, skillHashtagLabel, skillLabelForSlug } from '@/lib/skillTags'
import { supabase } from '@/lib/supabase'
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

type SkillsContextValue = {
  skills: SkillRow[]
  loading: boolean
  refresh: () => Promise<void>
  labelForSlug: (slug: string) => string
  colorForSlug: (slug: string) => string
  hashtagForSlug: (slug: string) => string
}

const SkillsContext = createContext<SkillsContextValue | null>(null)

/**
 * The skills catalog. Loads from Supabase in live mode and falls back to the bundled
 * copy (same slugs as the migrations) in demo mode or when the request fails, so
 * pickers are never empty.
 */
export function SkillsProvider({ children }: { children: React.ReactNode }) {
  const [skills, setSkills] = useState<SkillRow[]>(LOCAL_SKILLS)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    if (!isLive()) {
      setSkills(LOCAL_SKILLS)
      return
    }
    setLoading(true)
    const { data, error } = await supabase.from('skills').select('id, slug, name, color').order('name')
    setSkills(!error && data && data.length > 0 ? (data as SkillRow[]) : LOCAL_SKILLS)
    setLoading(false)
  }, [])

  useEffect(() => {
    void load()
    return onModeChange(() => void load())
  }, [load])

  const value = useMemo<SkillsContextValue>(
    () => ({
      skills,
      loading,
      refresh: load,
      labelForSlug: (slug) => skillLabelForSlug(slug, skills),
      colorForSlug: (slug) => skillColorForSlug(slug, skills),
      hashtagForSlug: (slug) => skillHashtagLabel(slug, skills),
    }),
    [skills, loading, load]
  )

  return <SkillsContext.Provider value={value}>{children}</SkillsContext.Provider>
}

export function useSkills() {
  const ctx = useContext(SkillsContext)
  if (!ctx) throw new Error('useSkills must be used within SkillsProvider')
  return ctx
}
