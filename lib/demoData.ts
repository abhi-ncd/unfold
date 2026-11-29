import type { PostComment, SkillPost } from './learning'

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()
const img = (seed: string) => `https://picsum.photos/seed/unfold-${seed}/800/1000`

export const DEMO_USER_ID = 'demo-user'

export type DemoProfile = {
  id: string
  username: string
  bio: string
  avatarUrl?: string
}

export const DEMO_CREATORS: DemoProfile[] = [
  { id: 'u-riff', username: 'riff.lab', bio: 'Fingerstyle guitar, one slow rep at a time.' },
  { id: 'u-groove', username: 'groove.camp', bio: 'Drummer. Metronome is my best friend.' },
  { id: 'u-line', username: 'line.to.form', bio: 'Daily gesture drawing and figure studies.' },
  { id: 'u-street', username: 'street.progress', bio: 'Learning to skate at 27. Logging every fall.' },
  { id: 'u-pixel', username: 'pixel.practice', bio: 'Frontend dev sharing small wins.' },
  { id: 'u-light', username: 'light.chaser', bio: 'Portraits with one light and a reflector.' },
  { id: 'u-knead', username: 'knead.to.know', bio: 'Sourdough, laminated dough, lots of flour.' },
  { id: 'u-board', username: 'endgame.club', bio: 'Chess endgames explained in 60 seconds.' },
]

const creator = (username: string) => DEMO_CREATORS.find((c) => c.username === username)!

const post = (
  id: string,
  username: string,
  caption: string,
  tags: string[],
  likes: number,
  comments: number,
  ageHours: number
): SkillPost => ({
  id,
  userId: creator(username).id,
  user: username,
  image: img(id),
  caption,
  likes,
  comments,
  tags,
  createdAt: hoursAgo(ageHours),
})

export const DEMO_POSTS: SkillPost[] = [
  post('d1', 'riff.lab', 'Fingerstyle transitions at 70 bpm. Slow is clean, clean is fast.', ['guitar'], 128, 3, 2),
  post('d2', 'groove.camp', 'Metronome at 95. Working on hi-hat control with the left hand only.', ['drums'], 342, 2, 5),
  post('d3', 'line.to.form', 'Gesture sprint: 20 poses in 10 minutes. Focus on the line of action.', ['drawing'], 271, 2, 9),
  post('d4', 'street.progress', 'Kickflip attempts: 8 landed out of 20. Pop timing is finally clicking.', ['skateboarding'], 411, 3, 14),
  post('d5', 'pixel.practice', 'Built a custom hook today and fixed a stale state bug. Notes in the caption.', ['coding'], 199, 1, 20),
  post('d6', 'light.chaser', 'Golden-hour portrait setup with one reflector. Before and after.', ['photography'], 156, 1, 26),
  post('d7', 'knead.to.know', 'Day 12 of sourdough. Open crumb at last, 78% hydration.', ['baking', 'cooking'], 512, 2, 31),
  post('d8', 'endgame.club', 'King and pawn vs king: the one rule that wins every time.', ['chess'], 233, 1, 40),
  post('d9', 'riff.lab', 'Travis picking pattern broken down into four steps.', ['guitar', 'songwriting'], 301, 0, 52),
  post('d10', 'line.to.form', 'Storyboard sketch for a short animation, then a camera test.', ['drawing', 'animation'], 224, 0, 70),
  post('d11', 'pixel.practice', 'Redesigned a settings screen. Spacing tokens made it 10x easier.', ['ui-ux', 'design'], 187, 0, 90),
  post('d12', 'groove.camp', 'Paradiddle speed ladder: 60 to 120 bpm in five minutes.', ['drums'], 276, 0, 120),
]

const comment = (id: string, username: string, body: string, ageHours: number): PostComment => ({
  id,
  username,
  body,
  created_at: hoursAgo(ageHours),
})

export const DEMO_COMMENTS: Record<string, PostComment[]> = {
  d1: [
    comment('c1', 'groove.camp', 'That thumb independence is getting so smooth.', 1),
    comment('c2', 'pixel.practice', 'What song is this from?', 1.5),
    comment('c3', 'light.chaser', 'Slow practice really pays off.', 1.8),
  ],
  d2: [
    comment('c4', 'riff.lab', 'Left hand only is brutal. Respect.', 3),
    comment('c5', 'street.progress', 'Saving this for when I start drums.', 4),
  ],
  d3: [
    comment('c6', 'knead.to.know', 'The line of action tip helped me a lot.', 6),
    comment('c7', 'endgame.club', 'Twenty poses in ten minutes is wild.', 7),
  ],
  d4: [
    comment('c8', 'pixel.practice', '8 out of 20 is huge progress.', 10),
    comment('c9', 'light.chaser', 'Back foot placement looks much better.', 11),
    comment('c10', 'riff.lab', 'Keep logging these, it is fun to watch.', 12),
  ],
  d5: [comment('c11', 'line.to.form', 'Stale closures get everyone.', 15)],
  d6: [comment('c12', 'line.to.form', 'The reflector makes such a difference.', 22)],
  d7: [
    comment('c13', 'light.chaser', 'That crumb!', 25),
    comment('c14', 'groove.camp', 'Recipe please.', 28),
  ],
  d8: [comment('c15', 'pixel.practice', 'Opposition finally makes sense.', 33)],
}

/** Followers per demo creator, so profiles show believable numbers. */
export const DEMO_FOLLOWER_COUNTS: Record<string, number> = {
  'u-riff': 1240,
  'u-groove': 980,
  'u-line': 2310,
  'u-street': 640,
  'u-pixel': 1530,
  'u-light': 870,
  'u-knead': 3120,
  'u-board': 450,
}
