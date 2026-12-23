// Exercise library and beginner plan.
// `equip`: what you need — 'none' (bodyweight), 'dumbbells', or 'gym' (machines).
// `alts`: replacements, best first. Used when you lack the equipment or want a swap.
// `weight` is a starting suggestion in kg (0 = bodyweight). `unit: 's'` = seconds held.
// `figure`: which drawing to use (defaults to the id); `bare`: draw without dumbbells.

export const MUSCLES = ['Chest', 'Back', 'Shoulders', 'Legs', 'Core']
export const EQUIPMENT = [
  ['none', 'No equipment'],
  ['dumbbells', 'Dumbbells at home'],
  ['gym', 'Full gym'],
]
const LEVEL = { none: 0, dumbbells: 1, gym: 2 }
export const canUse = (ex, equipment) => LEVEL[ex.equip] <= LEVEL[equipment ?? 'gym']

export const EXERCISES = {
  'db-bench': { name: 'Dumbbell bench press', equip: 'dumbbells', sets: 3, reps: 8, weight: 12, step: 1, muscles: ['Chest', 'Shoulders'], tip: 'Feet flat. Lower slowly until elbows are just below the bench.', alts: ['pushup'] },
  'db-row': { name: 'One-arm dumbbell row', equip: 'dumbbells', sets: 3, reps: 10, weight: 14, step: 1, muscles: ['Back'], tip: 'Flat back. Pull the elbow towards your hip.', alts: ['superman'] },
  ohp: { name: 'Seated overhead press', equip: 'dumbbells', sets: 3, reps: 8, weight: 8, step: 1, muscles: ['Shoulders'], tip: 'Ribs down. Press straight up, not forwards.', alts: ['pike-pushup'] },
  pulldown: { name: 'Lat pulldown', equip: 'gym', sets: 3, reps: 12, weight: 30, step: 2.5, muscles: ['Back'], tip: 'Pull the bar to your upper chest, not behind the neck.', alts: ['db-row', 'superman'] },
  plank: { name: 'Plank', equip: 'none', sets: 3, reps: 40, unit: 's', weight: 0, step: 0, muscles: ['Core'], tip: 'Squeeze glutes. Stop when your hips start to sag.', alts: ['deadbug', 'side-plank'] },
  goblet: { name: 'Goblet squat', equip: 'dumbbells', sets: 3, reps: 10, weight: 14, step: 2, muscles: ['Legs'], tip: 'Chest up. Sit between your heels, knees follow toes.', alts: ['db-squat', 'bw-squat'] },
  rdl: { name: 'Romanian deadlift', equip: 'dumbbells', sets: 3, reps: 10, weight: 20, step: 2, muscles: ['Legs', 'Back'], tip: 'Soft knees. Push hips back until you feel the hamstrings.', alts: ['bw-hinge', 'bw-bridge'] },
  lunge: { name: 'Reverse lunge', equip: 'dumbbells', sets: 3, reps: 8, weight: 8, step: 1, muscles: ['Legs'], tip: 'Reps are per leg. Step back far enough to keep the front shin upright.', alts: ['bw-lunge'] },
  bridge: { name: 'Glute bridge', equip: 'dumbbells', sets: 3, reps: 12, weight: 20, step: 2, muscles: ['Legs'], tip: 'Pause one second at the top.', alts: ['bw-bridge'] },
  deadbug: { name: 'Dead bug', equip: 'none', sets: 3, reps: 10, weight: 0, step: 0, muscles: ['Core'], tip: 'Lower back stays pressed into the floor.', alts: ['plank'] },
  pushup: { name: 'Push-up', equip: 'none', sets: 3, reps: 10, weight: 0, step: 0, muscles: ['Chest', 'Shoulders'], tip: 'Hands on a bench to make it easier, floor to make it harder.', alts: ['db-bench'] },
  'db-squat': { name: 'Dumbbell squat', equip: 'dumbbells', sets: 3, reps: 10, weight: 10, step: 1, muscles: ['Legs'], tip: 'Dumbbells at your sides, heels down.', alts: ['goblet', 'bw-squat'] },
  'cable-row': { name: 'Seated cable row', equip: 'gym', sets: 3, reps: 12, weight: 25, step: 2.5, muscles: ['Back'], tip: 'Sit tall. Squeeze shoulder blades together at the end.', alts: ['db-row', 'superman'] },
  stepup: { name: 'Step-up', equip: 'dumbbells', sets: 3, reps: 8, weight: 6, step: 1, muscles: ['Legs'], tip: 'Reps are per leg. Drive through the whole foot on the box.', alts: ['bw-stepup', 'bw-lunge'] },
  'side-plank': { name: 'Side plank', equip: 'none', sets: 3, reps: 30, unit: 's', weight: 0, step: 0, muscles: ['Core'], tip: 'Seconds per side. Keep hips stacked.', alts: ['plank'] },
  // Bodyweight versions (no equipment)
  superman: { name: 'Superman hold', equip: 'none', sets: 3, reps: 12, weight: 0, step: 0, muscles: ['Back'], tip: 'Lift chest and legs together, hold 2 seconds, lower slowly.', alts: ['db-row'] },
  'pike-pushup': { name: 'Pike push-up', equip: 'none', sets: 3, reps: 8, weight: 0, step: 0, muscles: ['Shoulders'], tip: 'Hips high like an upside-down V. Lower your head towards the floor.', alts: ['pushup'] },
  'bw-squat': { name: 'Bodyweight squat', equip: 'none', sets: 3, reps: 15, weight: 0, step: 0, muscles: ['Legs'], tip: 'Arms forward for balance. Sit back, chest up.', figure: 'db-squat', bare: true, alts: ['goblet'] },
  'bw-hinge': { name: 'Hip hinge (good morning)', equip: 'none', sets: 3, reps: 15, weight: 0, step: 0, muscles: ['Legs', 'Back'], tip: 'Hands on hips. Push hips back with a flat back, then stand tall.', figure: 'rdl', bare: true, alts: ['rdl'] },
  'bw-lunge': { name: 'Reverse lunge (bodyweight)', equip: 'none', sets: 3, reps: 10, weight: 0, step: 0, muscles: ['Legs'], tip: 'Reps are per leg. Hold a wall for balance if you need to.', figure: 'lunge', bare: true, alts: ['lunge'] },
  'bw-bridge': { name: 'Glute bridge (bodyweight)', equip: 'none', sets: 3, reps: 15, weight: 0, step: 0, muscles: ['Legs'], tip: 'Squeeze your glutes hard at the top for 2 seconds.', figure: 'bridge', bare: true, alts: ['bridge'] },
  'bw-stepup': { name: 'Step-up onto a stair', equip: 'none', sets: 3, reps: 10, weight: 0, step: 0, muscles: ['Legs'], tip: 'Reps are per leg. Use the bottom stair, hold the rail.', figure: 'stepup', bare: true, alts: ['stepup'] },
}
for (const [id, ex] of Object.entries(EXERCISES)) ex.id = id

export const WORKOUTS = {
  upperA: { id: 'upperA', name: 'Upper body A', minutes: 45, exercises: ['db-bench', 'db-row', 'ohp', 'pulldown', 'plank'] },
  lowerA: { id: 'lowerA', name: 'Lower body A', minutes: 45, exercises: ['goblet', 'rdl', 'lunge', 'bridge', 'deadbug'] },
  fullB: { id: 'fullB', name: 'Full body B', minutes: 40, exercises: ['pushup', 'db-squat', 'cable-row', 'stepup', 'side-plank'] },
}
export const ROTATION = ['upperA', 'lowerA', 'fullB']

// Pick the version of an exercise the user can actually do.
// Avoids repeating an exercise already in the same workout (`used`).
export function resolveExercise(id, equipment, used = new Set()) {
  const ex = EXERCISES[id]
  if (canUse(ex, equipment)) return ex
  const options = ex.alts.map((a) => EXERCISES[a]).filter((a) => canUse(a, equipment))
  return options.find((a) => !used.has(a.id)) ?? options[0] ?? ex
}

// A workout's exercises for this user, with any swaps made during a session.
export function exercisesFor(workoutId, equipment, swaps = {}) {
  const used = new Set()
  return WORKOUTS[workoutId].exercises.map((id, i) => {
    const ex = swaps[i] ? EXERCISES[swaps[i]] : resolveExercise(id, equipment, used)
    used.add(ex.id)
    return ex
  })
}

// Swap options: listed alternatives first, then anything working the same main muscle.
export function swapOptions(ex, equipment) {
  const listed = ex.alts.map((a) => EXERCISES[a])
  const same = Object.values(EXERCISES).filter((o) => o.id !== ex.id && o.muscles[0] === ex.muscles[0] && !listed.includes(o))
  return [...listed, ...same].filter((o) => canUse(o, equipment))
}

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const DEFAULT_DAYS = [1, 3, 5]
