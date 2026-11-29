export type { SkillRow, SkillTag } from './skillTags'
export { skillColorForSlug, skillHashtagLabel, skillLabelForSlug } from './skillTags'

import type { SkillTag } from './skillTags'

export type SkillPost = {
  id: string
  userId?: string
  user: string
  avatarUrl?: string
  image: string
  video?: string
  caption: string
  likes: number
  comments: number
  tags: SkillTag[]
  createdAt: string
  /** Storage paths, present for live posts so owners can delete the files. */
  videoPath?: string
  thumbPath?: string | null
}

export type LearningLog = {
  id: string
  skill: SkillTag
  minutes: number
  note: string
  createdAt: string
}

export type PostComment = {
  id: string
  body: string
  created_at: string
  username: string
  userId?: string
}
