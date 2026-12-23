// "10-minute reset": a gentle guided routine for rest days.
// Each step uses an exercise drawing and a timer.

export const MOBILITY = {
  id: 'reset',
  name: '10-minute reset',
  steps: [
    { figure: 'cat-cow', name: 'Cat–cow', seconds: 60, cue: 'On hands and knees. Slowly round your back up, then let it sag as you look forward. Move with your breath.' },
    { figure: 'childs-pose', name: 'Child’s pose', seconds: 60, cue: 'Sit back onto your heels, arms reaching forward. Breathe into your lower back.' },
    { figure: 'hip-flexor', name: 'Hip flexor stretch — left', seconds: 45, cue: 'Left knee down, right foot forward. Squeeze your left glute and shift your hips forward.' },
    { figure: 'hip-flexor', name: 'Hip flexor stretch — right', seconds: 45, cue: 'Switch sides: right knee down. Reach your arm up for a deeper stretch.' },
    { figure: 'bw-hinge', name: 'Hamstring hinge', seconds: 60, cue: 'Hands on hips. Push your hips back slowly until you feel the back of your legs, then stand.' },
    { figure: 'bw-squat', name: 'Squat and hold', seconds: 60, cue: 'Sit into a comfortable squat, hold 5 seconds, stand. Repeat gently.' },
    { figure: 'bw-bridge', name: 'Glute bridge', seconds: 60, cue: 'Slow lifts. Pause at the top and squeeze.' },
    { figure: 'deadbug', name: 'Dead bug', seconds: 60, cue: 'Slow and controlled. Keep your lower back on the floor.' },
    { figure: 'childs-pose', name: 'Child’s pose to finish', seconds: 60, cue: 'Long, slow breaths. Nice work.' },
  ],
}

export const mobilityMinutes = () => Math.round(MOBILITY.steps.reduce((s, x) => s + x.seconds, 0) / 60)
