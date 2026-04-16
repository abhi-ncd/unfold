export type { SkillRow, SkillTag } from './skillTags'
export { skillColorForSlug, skillHashtagLabel, skillLabelForSlug } from './skillTags'

import type { SkillTag } from './skillTags'

export type SkillPost = {
  id: string
  user: string
  avatarUrl?: string
  image: string
  video?: string
  caption: string
  likes: number
  comments: number
  tags: SkillTag[]
}

export type LearningLog = {
  id: string
  skill: SkillTag
  minutes: number
  note: string
  createdAt: string
}

export const SKILL_FEED: SkillPost[] = [
  {
    id: '1',
    user: 'riff.lab',
    image: 'https://picsum.photos/800/1000?guitar-1',
    caption: 'Practicing fingerstyle transitions at 70 bpm. Slow = clean.',
    likes: 128,
    comments: 12,
    tags: ['guitar'],
  },
  {
    id: '2',
    user: 'groove.camp',
    image: 'https://picsum.photos/800/1000?drums-1',
    caption: 'Metronome at 95. Tight hi-hat control today.',
    likes: 342,
    comments: 48,
    tags: ['drums'],
  },
  {
    id: '3',
    user: 'line.to.form',
    image: 'https://picsum.photos/800/1000?drawing-1',
    caption: 'Gesture drawing sprint: 20 poses in 10 minutes.',
    likes: 271,
    comments: 19,
    tags: ['drawing'],
  },
  {
    id: '4',
    user: 'street.progress',
    image: 'https://picsum.photos/800/1000?skate-1',
    caption: 'Kickflip attempts: 8 landed out of 20. Better pop timing.',
    likes: 411,
    comments: 67,
    tags: ['skateboarding'],
  },
  {
    id: '5',
    user: 'pixel.practice',
    image: 'https://picsum.photos/800/1000?coding-1',
    caption: 'Building a custom hook and fixing stale state bugs.',
    likes: 199,
    comments: 24,
    tags: ['coding'],
  },
  {
    id: '6',
    user: 'light.chaser',
    image: 'https://picsum.photos/800/1000?photo-1',
    caption: 'Golden-hour portrait setup with one reflector.',
    likes: 156,
    comments: 17,
    tags: ['photography'],
  },
  {
    id: '7',
    user: 'hybrid.creator',
    image: 'https://picsum.photos/800/1000?hybrid-1',
    caption: 'Storyboard sketch + camera test for tomorrow reel.',
    likes: 224,
    comments: 35,
    tags: ['drawing', 'photography'],
  },
]
