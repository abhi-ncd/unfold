import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import {
  type SkillRow,
  skillColorForSlug,
  skillHashtagLabel,
  skillLabelForSlug,
} from '@/lib/skillTags'
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

type SkillsContextValue = {
  skills: SkillRow[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  labelForSlug: (slug: string) => string
  colorForSlug: (slug: string) => string
  hashtagForSlug: (slug: string) => string
}

const SkillsContext = createContext<SkillsContextValue | null>(null)

export function SkillsProvider({ children }: { children: React.ReactNode }) {
  const [skills, setSkills] = useState<SkillRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setSkills([])
      setError(null)
      setLoading(false)
      return
    }

    setLoading(true)
    const { data, error: e } = await supabase
      .from('skills')
      .select('id, slug, name, color')
      .order('name')

    if (e) {
      setError(e.message)
      setSkills([])
    } else {
      setError(null)
      setSkills((data ?? []) as SkillRow[])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const labelForSlug = useCallback(
    (slug: string) => skillLabelForSlug(slug, skills),
    [skills]
  )
  const colorForSlug = useCallback(
    (slug: string) => skillColorForSlug(slug, skills),
    [skills]
  )
  const hashtagForSlug = useCallback(
    (slug: string) => skillHashtagLabel(slug, skills),
    [skills]
  )

  const value = useMemo(
    () => ({
      skills,
      loading,
      error,
      refresh: load,
      labelForSlug,
      colorForSlug,
      hashtagForSlug,
    }),
    [skills, loading, error, load, labelForSlug, colorForSlug, hashtagForSlug]
  )

  return <SkillsContext.Provider value={value}>{children}</SkillsContext.Provider>
}

export function useSkills() {
  const ctx = useContext(SkillsContext)
  if (!ctx) {
    throw new Error('useSkills must be used within SkillsProvider')
  }
  return ctx
}
