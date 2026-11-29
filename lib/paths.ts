/**
 * Learning paths: short, structured courses for a skill (the "Master" step of the
 * redesign deck). Content is curated in the app; only progress and certificates are
 * stored per user (see supabase/migrations/202611290008_paths_views_profiles.sql).
 */

export type QuizQuestion = {
  q: string
  options: string[]
  answer: number
}

export type Lesson = {
  id: string
  title: string
  minutes: number
  summary: string
  steps: string[]
  practice: string
}

export type LearningPath = {
  id: string
  skill: string
  title: string
  tagline: string
  level: 'Beginner' | 'Intermediate'
  /** Lessons after the first `freeLessons` need Unfold Plus. */
  premium: boolean
  freeLessons: number
  lessons: Lesson[]
  quiz: QuizQuestion[]
}

export const PASS_MARK = 0.7

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'guitar-first-songs',
    skill: 'guitar',
    title: 'Guitar: your first songs',
    tagline: 'From open chords to a full strumming song in four weeks.',
    level: 'Beginner',
    premium: false,
    freeLessons: 4,
    lessons: [
      {
        id: 'g1',
        title: 'Posture, tuning and the first three chords',
        minutes: 15,
        summary: 'Set up so practice feels easy, then learn G, C and D.',
        steps: [
          'Tune with a free tuner app, low E to high E.',
          'Keep the thumb behind the neck, wrist relaxed.',
          'Press just behind the fret, not on top of it.',
          'Play G, C and D one string at a time to check each note rings.',
        ],
        practice: 'Hold each chord for 4 slow counts, then switch. Repeat for 10 minutes.',
      },
      {
        id: 'g2',
        title: 'Clean chord changes',
        minutes: 15,
        summary: 'Changes are where songs fall apart. Train them on their own.',
        steps: [
          'Find the "anchor" finger that stays put between two chords.',
          'Lift all fingers together and land them together.',
          'Use one-minute change drills: count switches in 60 seconds.',
        ],
        practice: 'Do three one-minute drills for G to C and C to D. Log your best count.',
      },
      {
        id: 'g3',
        title: 'Down-up strumming',
        minutes: 20,
        summary: 'A steady right hand makes simple chords sound like music.',
        steps: [
          'Keep the arm moving down and up like a pendulum, even on misses.',
          'Start with all downstrokes at 60 bpm.',
          'Add upstrokes on the "and": D D U D U.',
        ],
        practice: 'Strum D D U D U on one chord for 5 minutes, then over G C D.',
      },
      {
        id: 'g4',
        title: 'Put it together: your first song',
        minutes: 25,
        summary: 'Combine chords and strumming into a full song.',
        steps: [
          'Pick a G C D song you like.',
          'Play it at half speed with only downstrokes.',
          'Add the full strum pattern once changes feel easy.',
          'Record yourself and post it to see how far you came.',
        ],
        practice: 'Play the song start to finish three times without stopping.',
      },
    ],
    quiz: [
      { q: 'Where should your fingertip press on the string?', options: ['On top of the fret wire', 'Just behind the fret', 'Halfway between frets'], answer: 1 },
      { q: 'What is an anchor finger?', options: ['A finger that stays put between two chords', 'Your thumb', 'The finger that strums'], answer: 0 },
      { q: 'When strumming, the arm should…', options: ['Stop between strums', 'Keep moving like a pendulum', 'Only move down'], answer: 1 },
    ],
  },
  {
    id: 'drums-groove-basics',
    skill: 'drums',
    title: 'Drums: lock in a groove',
    tagline: 'Rock beat, fills and timing with a metronome.',
    level: 'Beginner',
    premium: true,
    freeLessons: 2,
    lessons: [
      {
        id: 'd1',
        title: 'Grip, stroke and the metronome',
        minutes: 15,
        summary: 'Relaxed grip and even strokes come before speed.',
        steps: ['Matched grip, fulcrum between thumb and index finger.', 'Let the stick rebound off the pad.', 'Play quarter notes at 60 bpm with a click.'],
        practice: 'Single strokes at 60, 70 and 80 bpm, two minutes each.',
      },
      {
        id: 'd2',
        title: 'The basic rock beat',
        minutes: 20,
        summary: 'Hi-hat eighths, kick on 1 and 3, snare on 2 and 4.',
        steps: ['Learn the hi-hat line alone.', 'Add the kick, then the snare.', 'Count out loud: 1 & 2 & 3 & 4 &.'],
        practice: 'Play the beat for 5 minutes straight at 70 bpm.',
      },
      {
        id: 'd3',
        title: 'Your first fill',
        minutes: 20,
        summary: 'Fills are short phrases that lead back to the groove.',
        steps: ['Play four snare sixteenths on beat 4.', 'Move them around the toms.', 'Land on a crash and the kick on 1.'],
        practice: 'Three bars of groove, one bar of fill, repeat for 8 minutes.',
      },
      {
        id: 'd4',
        title: 'Rudiments for speed',
        minutes: 15,
        summary: 'Paradiddles build control between hands.',
        steps: ['RLRR LRLL slowly.', 'Accent the first note of each group.', 'Climb 5 bpm at a time.'],
        practice: 'Speed ladder from 60 to your limit, then back down.',
      },
    ],
    quiz: [
      { q: 'In a basic rock beat, the snare lands on…', options: ['1 and 3', '2 and 4', 'Every eighth note'], answer: 1 },
      { q: 'What is a paradiddle?', options: ['RLRR LRLL', 'RLRL RLRL', 'RRLL RRLL'], answer: 0 },
      { q: 'Why practise with a metronome?', options: ['To build steady timing', 'To play louder', 'It is only for beginners'], answer: 0 },
    ],
  },
  {
    id: 'drawing-figure',
    skill: 'drawing',
    title: 'Drawing: figures with life',
    tagline: 'Gesture, proportion and simple shading.',
    level: 'Beginner',
    premium: true,
    freeLessons: 2,
    lessons: [
      {
        id: 'dr1',
        title: 'Gesture in 30 seconds',
        minutes: 15,
        summary: 'Capture the movement before the details.',
        steps: ['Find the line of action through the spine.', 'Draw it in one stroke.', 'Add head, ribcage and pelvis as simple shapes.'],
        practice: '20 poses at 30 seconds each from a free pose site.',
      },
      {
        id: 'dr2',
        title: 'Proportion with the head unit',
        minutes: 20,
        summary: 'An adult figure is about 7.5 heads tall.',
        steps: ['Mark head units down the page.', 'Place hips at the halfway point.', 'Check knees at about two units below the hips.'],
        practice: 'Five 5-minute standing figures using head units.',
      },
      {
        id: 'dr3',
        title: 'Light and shadow',
        minutes: 20,
        summary: 'Two values make a drawing feel solid.',
        steps: ['Pick one light direction.', 'Shade everything facing away in one flat tone.', 'Add a darker core shadow at the turn.'],
        practice: 'Shade a sphere, a cylinder and a box, then a quick figure.',
      },
      {
        id: 'dr4',
        title: 'A finished study',
        minutes: 30,
        summary: 'Gesture, proportion and value in one drawing.',
        steps: ['Start with a 1-minute gesture.', 'Check proportions.', 'Block in two values, then refine edges.'],
        practice: 'One 30-minute study. Post it with #drawing.',
      },
    ],
    quiz: [
      { q: 'What do you draw first in a gesture?', options: ['The face', 'The line of action', 'The hands'], answer: 1 },
      { q: 'An adult figure is roughly how many heads tall?', options: ['5', '7.5', '10'], answer: 1 },
      { q: 'The core shadow sits…', options: ['Where the form turns away from light', 'On the brightest spot', 'Only on the ground'], answer: 0 },
    ],
  },
  {
    id: 'coding-first-app',
    skill: 'coding',
    title: 'Coding: build your first app',
    tagline: 'Variables to a working to-do app in JavaScript.',
    level: 'Beginner',
    premium: true,
    freeLessons: 2,
    lessons: [
      {
        id: 'c1',
        title: 'Values, variables and logging',
        minutes: 20,
        summary: 'Store data and print it to see what your code does.',
        steps: ['Open a browser console or an online playground.', 'Use const for values that do not change, let for ones that do.', 'console.log everything while you learn.'],
        practice: 'Write five variables about yourself and log a sentence using them.',
      },
      {
        id: 'c2',
        title: 'Functions and conditions',
        minutes: 20,
        summary: 'Reusable steps and decisions.',
        steps: ['Write a function that takes a name and returns a greeting.', 'Use if/else to greet differently in the morning.', 'Call it with different inputs.'],
        practice: 'Write a function that grades a score from 0 to 100 as A to F.',
      },
      {
        id: 'c3',
        title: 'Arrays and loops',
        minutes: 25,
        summary: 'Work with lists of things.',
        steps: ['Create an array of tasks.', 'Use map to change each one and filter to remove some.', 'Loop and log each task with its index.'],
        practice: 'Keep a list of tasks, mark some done, print only the open ones.',
      },
      {
        id: 'c4',
        title: 'A tiny to-do app',
        minutes: 30,
        summary: 'Put it together with a simple web page.',
        steps: ['One input, one button, one list.', 'On click, push the text into the array and re-render.', 'Add a "done" toggle.'],
        practice: 'Finish the app and post a screen recording with #coding.',
      },
    ],
    quiz: [
      { q: 'Which keyword declares a value that will not be reassigned?', options: ['let', 'const', 'var'], answer: 1 },
      { q: 'What does filter return?', options: ['A new array with only matching items', 'The first match', 'A number'], answer: 0 },
      { q: 'Why log values while learning?', options: ['To see what the code is actually doing', 'It makes code faster', 'It is required'], answer: 0 },
    ],
  },
  {
    id: 'photo-portraits',
    skill: 'photography',
    title: 'Photography: better portraits',
    tagline: 'Light, framing and editing with just a phone.',
    level: 'Beginner',
    premium: false,
    freeLessons: 4,
    lessons: [
      {
        id: 'p1',
        title: 'Find the light',
        minutes: 15,
        summary: 'Soft window light flatters almost everyone.',
        steps: ['Place your subject facing a window, side-on.', 'Turn off overhead lights.', 'Watch how the shadow side changes as they turn.'],
        practice: 'Take 10 photos at different angles to the window. Pick your best.',
      },
      {
        id: 'p2',
        title: 'Framing and focus',
        minutes: 15,
        summary: 'Rule of thirds, eye level and tap-to-focus on the eyes.',
        steps: ['Turn on the grid.', 'Put the eyes on the top third line.', 'Tap to focus on the nearest eye and lock exposure.'],
        practice: 'Shoot one subject in three framings: tight, medium and wide.',
      },
      {
        id: 'p3',
        title: 'One reflector',
        minutes: 20,
        summary: 'Bounce light into the shadow side with anything white.',
        steps: ['Hold white card opposite the window.', 'Move it closer to fill shadows more.', 'Compare with and without.'],
        practice: 'Shoot a before and after pair using a reflector.',
      },
      {
        id: 'p4',
        title: 'A simple edit',
        minutes: 15,
        summary: 'Small edits beat heavy filters.',
        steps: ['Straighten and crop.', 'Lift shadows a little, lower highlights.', 'Warm the white balance slightly for skin.'],
        practice: 'Edit your best three portraits and post one.',
      },
    ],
    quiz: [
      { q: 'Where should the eyes sit with the rule of thirds?', options: ['Dead centre', 'On the top third line', 'Bottom of the frame'], answer: 1 },
      { q: 'A reflector is used to…', options: ['Fill in shadows', 'Block all light', 'Change the colour'], answer: 0 },
      { q: 'Where should you focus in a portrait?', options: ['The nose', 'The nearest eye', 'The background'], answer: 1 },
    ],
  },
  {
    id: 'skate-ollie',
    skill: 'skateboarding',
    title: 'Skateboarding: land the ollie',
    tagline: 'Stance, pop and slide, safely.',
    level: 'Beginner',
    premium: true,
    freeLessons: 2,
    lessons: [
      {
        id: 's1',
        title: 'Stance and balance',
        minutes: 15,
        summary: 'Find regular or goofy and get comfortable rolling.',
        steps: ['Wear a helmet.', 'Find your front foot: the one you step forward with when pushed.', 'Practise pushing and rolling on flat ground.'],
        practice: 'Roll and stop ten times on each side of a flat lot.',
      },
      {
        id: 's2',
        title: 'The pop',
        minutes: 15,
        summary: 'Snap the tail with the back foot while stationary.',
        steps: ['Back foot ball on the tail, front foot behind the bolts.', 'Crouch, then snap the tail down hard.', 'Jump at the same time.'],
        practice: '30 pops on grass or carpet so the board cannot roll.',
      },
      {
        id: 's3',
        title: 'The slide',
        minutes: 20,
        summary: 'Drag the front foot up to level the board.',
        steps: ['After the pop, slide the side of the front shoe up the grip tape.', 'Lift knees to your chest.', 'Land with feet over the bolts.'],
        practice: '30 stationary ollie attempts. Count landings.',
      },
      {
        id: 's4',
        title: 'Rolling ollies',
        minutes: 20,
        summary: 'Same motion at walking speed.',
        steps: ['Roll slowly.', 'Keep shoulders parallel to the board.', 'Pop and slide exactly as before.'],
        practice: '20 rolling attempts. Film one and post your progress.',
      },
    ],
    quiz: [
      { q: 'What do you do first in an ollie?', options: ['Slide the front foot', 'Pop the tail', 'Lift the front wheels by hand'], answer: 1 },
      { q: 'Where should you practise pops first?', options: ['On a steep hill', 'On grass or carpet', 'In traffic'], answer: 1 },
      { q: 'Shoulders should be…', options: ['Parallel to the board', 'Facing forward', 'Twisted back'], answer: 0 },
    ],
  },
  {
    id: 'baking-sourdough',
    skill: 'baking',
    title: 'Baking: sourdough from scratch',
    tagline: 'Starter, dough and your first open crumb.',
    level: 'Intermediate',
    premium: true,
    freeLessons: 2,
    lessons: [
      {
        id: 'b1',
        title: 'Make and feed a starter',
        minutes: 10,
        summary: 'Flour, water and a week of patience.',
        steps: ['Mix 50 g flour and 50 g water in a jar.', 'Discard half and feed daily.', 'It is ready when it doubles in 4 to 6 hours.'],
        practice: 'Feed daily for a week and log how much it rises.',
      },
      {
        id: 'b2',
        title: 'Mix and stretch',
        minutes: 30,
        summary: 'Strength comes from folds, not kneading.',
        steps: ['Mix 500 g flour, 350 g water, 100 g starter, 10 g salt.', 'Four sets of stretch and folds, 30 minutes apart.', 'Let it rise until about 50% bigger.'],
        practice: 'Make one dough and photograph it after each fold.',
      },
      {
        id: 'b3',
        title: 'Shape and proof',
        minutes: 20,
        summary: 'Surface tension gives the loaf its rise.',
        steps: ['Pre-shape into a round and rest 20 minutes.', 'Final shape tight, seam up into a floured bowl.', 'Proof overnight in the fridge.'],
        practice: 'Shape two loaves and compare tension.',
      },
      {
        id: 'b4',
        title: 'Bake and read the crumb',
        minutes: 60,
        summary: 'A hot pot and steam make the crust.',
        steps: ['Preheat a lidded pot at 250 °C.', 'Score, bake 20 minutes covered, 20 uncovered.', 'Cool fully before cutting.'],
        practice: 'Bake, slice and post your crumb shot.',
      },
    ],
    quiz: [
      { q: 'A starter is ready when it…', options: ['Smells sweet', 'Doubles within 4 to 6 hours', 'Turns grey'], answer: 1 },
      { q: 'What builds dough strength in this method?', options: ['Stretch and folds', 'Lots of yeast', 'Hot water'], answer: 0 },
      { q: 'When should you slice the loaf?', options: ['Straight from the oven', 'After it cools fully', 'Before baking'], answer: 1 },
    ],
  },
  {
    id: 'speaking-confidence',
    skill: 'public-speaking',
    title: 'Public speaking: speak with confidence',
    tagline: 'Structure a talk and deliver it calmly.',
    level: 'Beginner',
    premium: true,
    freeLessons: 2,
    lessons: [
      {
        id: 'ps1',
        title: 'One clear message',
        minutes: 15,
        summary: 'If the audience remembers one thing, what is it?',
        steps: ['Write your message in one sentence.', 'Cut anything that does not support it.', 'Open with why it matters to them.'],
        practice: 'Write a one-sentence message for a 2-minute talk.',
      },
      {
        id: 'ps2',
        title: 'Story structure',
        minutes: 20,
        summary: 'Problem, turning point, result.',
        steps: ['Start with a moment, not background.', 'Show the turning point.', 'End by repeating the message.'],
        practice: 'Outline your talk on three sticky notes.',
      },
      {
        id: 'ps3',
        title: 'Voice and pauses',
        minutes: 15,
        summary: 'Slow down and let pauses do the work.',
        steps: ['Breathe from the belly before you start.', 'Pause after key lines.', 'Vary pace and volume.'],
        practice: 'Record yourself and count filler words.',
      },
      {
        id: 'ps4',
        title: 'Deliver it',
        minutes: 20,
        summary: 'Rehearse out loud, then present.',
        steps: ['Rehearse standing up three times.', 'Make eye contact with one person per line.', 'Smile at the end and stop.'],
        practice: 'Give the talk to a friend or post a recording.',
      },
    ],
    quiz: [
      { q: 'How many core messages should a short talk have?', options: ['One', 'Five', 'As many as possible'], answer: 0 },
      { q: 'A good place to pause is…', options: ['After a key line', 'Mid-word', 'Never'], answer: 0 },
      { q: 'A strong opening usually…', options: ['Lists your CV', 'Says why it matters to the audience', 'Apologises'], answer: 1 },
    ],
  },
]

export const pathById = (id: string) => LEARNING_PATHS.find((p) => p.id === id)
export const pathsForSkill = (slug: string) => LEARNING_PATHS.filter((p) => p.skill === slug)

export function isLessonLocked(path: LearningPath, index: number, hasPlus: boolean) {
  return path.premium && !hasPlus && index >= path.freeLessons
}

export function certificateCode(userId: string, pathId: string) {
  let h = 0
  const s = `${userId}:${pathId}`
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return `UNF-${h.toString(36).toUpperCase().padStart(7, '0').slice(0, 7)}`
}
