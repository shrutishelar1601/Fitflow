// Beginner-friendly strength plan: three sessions a week.
// `weight` is a starting suggestion in kg (0 = bodyweight).
// `unit: 's'` means the target is seconds held, not reps.

export const MUSCLES = ['Chest', 'Back', 'Shoulders', 'Legs', 'Core']

export const WORKOUTS = {
  upperA: {
    id: 'upperA',
    name: 'Upper body A',
    minutes: 45,
    exercises: [
      { id: 'db-bench', name: 'Dumbbell bench press', sets: 3, reps: 8, weight: 12, step: 1, muscles: ['Chest', 'Shoulders'], tip: 'Feet flat. Lower slowly until elbows are just below the bench.' },
      { id: 'db-row', name: 'One-arm dumbbell row', sets: 3, reps: 10, weight: 14, step: 1, muscles: ['Back'], tip: 'Flat back. Pull the elbow towards your hip.' },
      { id: 'ohp', name: 'Seated overhead press', sets: 3, reps: 8, weight: 8, step: 1, muscles: ['Shoulders'], tip: 'Ribs down. Press straight up, not forwards.' },
      { id: 'pulldown', name: 'Lat pulldown', sets: 3, reps: 12, weight: 30, step: 2.5, muscles: ['Back'], tip: 'Pull the bar to your upper chest, not behind the neck.' },
      { id: 'plank', name: 'Plank', sets: 3, reps: 40, unit: 's', weight: 0, step: 0, muscles: ['Core'], tip: 'Squeeze glutes. Stop when your hips start to sag.' },
    ],
  },
  lowerA: {
    id: 'lowerA',
    name: 'Lower body A',
    minutes: 45,
    exercises: [
      { id: 'goblet', name: 'Goblet squat', sets: 3, reps: 10, weight: 14, step: 2, muscles: ['Legs'], tip: 'Chest up. Sit between your heels, knees follow toes.' },
      { id: 'rdl', name: 'Romanian deadlift', sets: 3, reps: 10, weight: 20, step: 2, muscles: ['Legs', 'Back'], tip: 'Soft knees. Push hips back until you feel the hamstrings.' },
      { id: 'lunge', name: 'Reverse lunge', sets: 3, reps: 8, weight: 8, step: 1, muscles: ['Legs'], tip: 'Reps are per leg. Step back far enough to keep the front shin upright.' },
      { id: 'bridge', name: 'Glute bridge', sets: 3, reps: 12, weight: 20, step: 2, muscles: ['Legs'], tip: 'Pause one second at the top.' },
      { id: 'deadbug', name: 'Dead bug', sets: 3, reps: 10, weight: 0, step: 0, muscles: ['Core'], tip: 'Lower back stays pressed into the floor.' },
    ],
  },
  fullB: {
    id: 'fullB',
    name: 'Full body B',
    minutes: 40,
    exercises: [
      { id: 'pushup', name: 'Push-up', sets: 3, reps: 10, weight: 0, step: 0, muscles: ['Chest', 'Shoulders'], tip: 'Hands on a bench to make it easier, floor to make it harder.' },
      { id: 'db-squat', name: 'Dumbbell squat', sets: 3, reps: 10, weight: 10, step: 1, muscles: ['Legs'], tip: 'Dumbbells at your sides, heels down.' },
      { id: 'cable-row', name: 'Seated cable row', sets: 3, reps: 12, weight: 25, step: 2.5, muscles: ['Back'], tip: 'Sit tall. Squeeze shoulder blades together at the end.' },
      { id: 'stepup', name: 'Step-up', sets: 3, reps: 8, weight: 6, step: 1, muscles: ['Legs'], tip: 'Reps are per leg. Drive through the whole foot on the box.' },
      { id: 'side-plank', name: 'Side plank', sets: 3, reps: 30, unit: 's', weight: 0, step: 0, muscles: ['Core'], tip: 'Seconds per side. Keep hips stacked.' },
    ],
  },
}

// Day of week (0 = Sunday) -> workout id. Other days are rest days.
export const WEEK_PLAN = { 1: 'upperA', 3: 'lowerA', 5: 'fullB' }
