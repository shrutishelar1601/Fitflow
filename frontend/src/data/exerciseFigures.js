// Side-view poses for each exercise, drawn on a 240 × 160 grid (floor at y = 150).
// Joints: hd head, sh shoulder, el elbow, ha hand, hp hip, kn knee, an ankle, to toe.
// "2" joints are the far-side limbs; if missing they copy the near side, slightly offset.
// `a` is the start position, `b` the end; the figure moves smoothly between them.
// `db`: where dumbbells are held ('both', 'near', 'goblet'). `equip`: static props.

export const FIGURES = {
  'db-bench': {
    db: 'both',
    equip: [['rect', 40, 104, 140, 7], ['line', 52, 111, 52, 150], ['line', 168, 111, 168, 150]],
    base: { hd: [164, 92], sh: [146, 98], hp: [92, 98], kn: [68, 112], an: [60, 148], to: [72, 150] },
    a: { el: [146, 74], ha: [146, 50] },
    b: { el: [130, 106], ha: [142, 82] },
  },
  'db-row': {
    db: 'near',
    equip: [['rect', 110, 104, 95, 7], ['line', 120, 111, 120, 150], ['line', 195, 111, 195, 150]],
    base: { hd: [86, 72], sh: [104, 78], hp: [152, 82], kn: [165, 103], an: [198, 103], to: [204, 98], kn2: [140, 118], an2: [134, 148], to2: [146, 150], el2: [112, 92], ha2: [120, 103] },
    a: { el: [103, 104], ha: [101, 128] },
    b: { el: [124, 66], ha: [120, 90] },
  },
  ohp: {
    db: 'both',
    equip: [['rect', 88, 104, 44, 6], ['line', 110, 110, 110, 150], ['rect', 84, 52, 5, 52]],
    base: { hd: [110, 40], sh: [110, 56], hp: [110, 102], kn: [142, 100], an: [142, 148], to: [154, 150] },
    a: { el: [124, 74], ha: [122, 52] },
    b: { el: [113, 30], ha: [114, 6] },
  },
  pulldown: {
    bar: true,
    equip: [['rect', 88, 104, 44, 6], ['line', 110, 110, 110, 150], ['rect', 132, 86, 22, 7]],
    base: { hd: [106, 42], sh: [106, 58], hp: [110, 102], kn: [142, 98], an: [144, 148], to: [156, 150] },
    a: { el: [110, 32], ha: [114, 8] },
    b: { el: [96, 82], ha: [112, 60] },
  },
  plank: {
    base: { el: [72, 148], ha: [94, 148], kn: [164, 137], an: [198, 145], to: [204, 150] },
    a: { hd: [56, 120], sh: [72, 126], hp: [130, 128] },
    b: { hd: [56, 118], sh: [72, 124], hp: [130, 125] },
  },
  goblet: {
    db: 'goblet',
    base: { an: [120, 148], to: [132, 150] },
    a: { hd: [120, 20], sh: [120, 38], el: [130, 62], ha: [130, 46], hp: [120, 86], kn: [124, 118] },
    b: { hd: [126, 58], sh: [120, 74], el: [132, 98], ha: [134, 82], hp: [100, 118], kn: [134, 114] },
  },
  rdl: {
    db: 'both',
    base: { an: [120, 148], to: [132, 150] },
    a: { hd: [120, 20], sh: [120, 38], el: [121, 62], ha: [122, 86], hp: [120, 86], kn: [123, 118] },
    b: { hd: [160, 60], sh: [144, 66], el: [144, 92], ha: [142, 116], hp: [100, 88], kn: [116, 118] },
  },
  lunge: {
    db: 'both',
    base: {},
    a: { hd: [120, 20], sh: [120, 38], el: [120, 62], ha: [120, 86], hp: [120, 86], kn: [123, 118], an: [120, 148], to: [132, 150], kn2: [119, 118], an2: [116, 148], to2: [128, 150] },
    b: { hd: [114, 44], sh: [114, 60], el: [115, 84], ha: [116, 108], hp: [112, 108], kn: [142, 112], an: [140, 148], to: [152, 150], kn2: [98, 140], an2: [68, 144], to2: [62, 150] },
  },
  bridge: {
    db: 'near',
    base: { hd: [40, 138], sh: [58, 144], an: [150, 148], to: [162, 150] },
    a: { el: [82, 146], ha: [106, 138], hp: [110, 144], kn: [138, 116] },
    b: { el: [80, 132], ha: [108, 108], hp: [112, 116], kn: [144, 110] },
  },
  deadbug: {
    base: { hd: [40, 136], sh: [58, 142], hp: [108, 142], el: [60, 116], ha: [62, 90], kn: [110, 108], an: [142, 108], to: [146, 100] },
    a: { el2: [56, 116], ha2: [58, 90], kn2: [106, 108], an2: [138, 108], to2: [142, 100] },
    b: { el2: [34, 130], ha2: [10, 134], kn2: [140, 128], an2: [172, 136], to2: [176, 128] },
  },
  pushup: {
    base: { ha: [70, 148], to: [206, 150] },
    a: { hd: [56, 90], sh: [72, 96], el: [71, 122], hp: [130, 112], kn: [165, 128], an: [200, 144] },
    b: { hd: [58, 128], sh: [74, 132], el: [94, 130], hp: [132, 136], kn: [166, 141], an: [200, 146] },
  },
  'db-squat': {
    db: 'both',
    base: { an: [120, 148], to: [132, 150] },
    a: { hd: [120, 20], sh: [120, 38], el: [121, 62], ha: [122, 86], hp: [120, 86], kn: [124, 118] },
    b: { hd: [126, 58], sh: [120, 74], el: [124, 96], ha: [128, 118], hp: [100, 118], kn: [134, 114] },
  },
  'cable-row': {
    cable: [210, 94],
    equip: [['rect', 52, 118, 56, 6], ['line', 80, 124, 80, 150], ['rect', 150, 96, 5, 26], ['rect', 212, 10, 10, 140], ['circle', 210, 94, 5]],
    base: { hd: [76, 50], sh: [78, 66], hp: [82, 114], kn: [116, 96], an: [148, 112], to: [150, 102] },
    a: { el: [104, 76], ha: [130, 84] },
    b: { el: [56, 84], ha: [84, 86] },
  },
  stepup: {
    db: 'both',
    equip: [['rect', 132, 130, 56, 20]],
    base: { an: [152, 128], to: [162, 130] },
    a: { hd: [116, 22], sh: [116, 38], el: [117, 62], ha: [118, 86], hp: [116, 86], kn: [144, 100], kn2: [114, 118], an2: [108, 148], to2: [120, 150] },
    b: { hd: [150, 4], sh: [150, 20], el: [151, 44], ha: [152, 68], hp: [150, 66], kn: [152, 98], kn2: [138, 98], an2: [126, 124], to2: [134, 128] },
  },
  'side-plank': {
    base: { hd: [50, 112], sh: [66, 122], el: [64, 148], ha: [86, 148], to: [206, 150] },
    a: { hp: [132, 134], kn: [166, 141], an: [200, 146], el2: [96, 114], ha2: [126, 126] },
    b: { hp: [132, 124], kn: [166, 136], an: [200, 144], el2: [96, 106], ha2: [126, 116] },
  },
}

// Extra figures: bodyweight back/shoulder moves and stretches.
// `sp` is an optional mid-spine joint so the back can round or arch.
Object.assign(FIGURES, {
  superman: {
    base: { hp: [112, 144] },
    a: { hd: [40, 134], sh: [58, 140], el: [36, 142], ha: [14, 144], kn: [146, 146], an: [180, 147], to: [186, 150] },
    b: { hd: [42, 120], sh: [60, 130], el: [38, 124], ha: [16, 116], kn: [146, 142], an: [180, 134], to: [186, 132] },
  },
  'pike-pushup': {
    base: { ha: [70, 148], an: [170, 142], to: [178, 150] },
    a: { hd: [72, 110], sh: [84, 104], el: [77, 126], hp: [130, 70], kn: [150, 106] },
    b: { hd: [78, 134], sh: [92, 124], el: [96, 146], hp: [134, 78], kn: [152, 110] },
  },
  'cat-cow': {
    base: { sh: [62, 108], el: [62, 128], ha: [62, 148], hp: [128, 110], kn: [128, 148], an: [162, 148], to: [168, 146] },
    a: { hd: [48, 124], sp: [95, 92] },
    b: { hd: [46, 98], sp: [95, 120] },
  },
  'childs-pose': {
    base: { an: [156, 148], to: [162, 146] },
    a: { hd: [48, 116], sh: [62, 108], sp: [95, 104], el: [62, 128], ha: [62, 148], hp: [128, 110], kn: [128, 148] },
    b: { hd: [82, 140], sh: [98, 134], sp: [124, 128], el: [72, 146], ha: [46, 148], hp: [150, 130], kn: [114, 148] },
  },
  'hip-flexor': {
    base: { an: [150, 148], to: [162, 150], kn2: [100, 148], an2: [68, 148], to2: [62, 146] },
    a: { hd: [112, 48], sh: [112, 64], el: [126, 90], ha: [116, 108], hp: [112, 114], kn: [150, 116] },
    b: { hd: [119, 52], sh: [120, 68], el: [122, 40], ha: [126, 16], hp: [124, 118], kn: [152, 118] },
  },
})

// Plain-language how-to for every exercise.
export const GUIDES = {
  'db-bench': { steps: ['Lie on the bench, feet flat, a dumbbell in each hand above your chest.', 'Lower slowly until your elbows are just below the bench, about 2 seconds.', 'Press back up until your arms are straight, without locking hard.'], avoid: 'Bouncing the weights off your chest or arching your back off the bench.' },
  'db-row': { steps: ['Put one knee and the same hand on the bench, back flat like a table.', 'Let the dumbbell hang straight down from your shoulder.', 'Pull your elbow up towards your hip, pause, and lower with control.'], avoid: 'Twisting your body to swing the weight up.' },
  ohp: { steps: ['Sit tall against the backrest, dumbbells at shoulder height.', 'Press straight up until your arms are almost straight.', 'Lower back to your shoulders in about 2 seconds.'], avoid: 'Leaning back and arching your lower back to push the weight.' },
  pulldown: { steps: ['Sit with your knees under the pad, hands a little wider than shoulders.', 'Pull the bar down to your upper chest, leading with your elbows.', 'Let it rise slowly until your arms are straight again.'], avoid: 'Pulling the bar behind your neck or leaning far back.' },
  plank: { steps: ['Forearms on the floor, elbows under shoulders.', 'Lift your body into one straight line from head to heels.', 'Squeeze your glutes and breathe steadily. Stop when your hips sag.'], avoid: 'Letting the hips drop or pushing them up into a tent.' },
  goblet: { steps: ['Hold one dumbbell upright against your chest, feet shoulder-width.', 'Sit down between your heels, chest up, knees following your toes.', 'Push through your whole foot to stand back up.'], avoid: 'Heels lifting off the floor or knees caving inwards.' },
  rdl: { steps: ['Stand tall, dumbbells in front of your thighs, knees soft.', 'Push your hips back and slide the weights down your legs, back flat.', 'When you feel a stretch in your hamstrings, squeeze your glutes and stand up.'], avoid: 'Rounding your back to reach lower.' },
  lunge: { steps: ['Stand tall with a dumbbell in each hand.', 'Step one foot back and lower until both knees bend to about 90°.', 'Push through the front foot to return. Do all reps, then switch legs.'], avoid: 'Front knee drifting far past the toes or wobbling inwards.' },
  bridge: { steps: ['Lie on your back, knees bent, feet flat. Rest a dumbbell on your hips.', 'Push through your heels and lift your hips until knees, hips and shoulders line up.', 'Pause one second at the top, then lower slowly.'], avoid: 'Over-arching your lower back at the top.' },
  deadbug: { steps: ['Lie on your back, arms up, knees bent at 90° above your hips.', 'Slowly lower one arm behind you and the opposite leg towards the floor.', 'Return and switch sides. Keep your lower back pressed down.'], avoid: 'Lower back lifting off the floor — make the movement smaller instead.' },
  pushup: { steps: ['Hands under your shoulders, body in a straight line.', 'Lower your chest towards the floor, elbows at about 45°.', 'Push back up. Hands on a bench makes it easier.'], avoid: 'Hips sagging or elbows flaring straight out to the sides.' },
  'db-squat': { steps: ['Stand with feet shoulder-width, a dumbbell at each side.', 'Sit down and back, chest up, until thighs are about level with the floor.', 'Stand back up by pushing through your whole foot.'], avoid: 'Leaning far forward or letting the heels lift.' },
  'cable-row': { steps: ['Sit tall, feet on the platform, knees slightly bent.', 'Pull the handle to your belly, squeezing your shoulder blades together.', 'Let your arms straighten slowly without rounding forward.'], avoid: 'Rocking your whole body back and forth to move the weight.' },
  stepup: { steps: ['Stand facing a sturdy box or step, a dumbbell in each hand.', 'Place one whole foot on the box and drive through it to stand up.', 'Step down with control. Do all reps, then switch legs.'], avoid: 'Pushing off the back foot instead of the one on the box.' },
  superman: { steps: ['Lie face down, arms stretched out in front.', 'Lift your chest, arms and legs a few centimetres off the floor.', 'Hold for 2 seconds, then lower slowly.'], avoid: 'Cranking your neck up — keep your eyes on the floor.' },
  'pike-pushup': { steps: ['Start in a push-up, then walk your feet in so your hips point up.', 'Bend your elbows and lower the top of your head towards the floor.', 'Press back up. Feet on a step makes it harder.'], avoid: 'Letting your hips drop — the more upright you are, the more it works the shoulders.' },
  'bw-squat': { steps: ['Feet shoulder-width, arms out in front for balance.', 'Sit down and back until your thighs are about level with the floor.', 'Push through your whole foot to stand.'], avoid: 'Heels lifting or knees caving inwards.' },
  'bw-hinge': { steps: ['Stand tall, hands on hips, knees soft.', 'Push your hips back with a flat back until you feel your hamstrings.', 'Squeeze your glutes to stand back up.'], avoid: 'Rounding your back or bending your knees into a squat.' },
  'bw-lunge': { steps: ['Stand tall, hands on hips.', 'Step one foot back and lower until both knees bend to about 90°.', 'Push through the front foot to return. Switch legs after your reps.'], avoid: 'Front knee wobbling inwards.' },
  'bw-bridge': { steps: ['Lie on your back, knees bent, feet flat.', 'Push through your heels and lift your hips.', 'Squeeze 2 seconds at the top, then lower.'], avoid: 'Pushing from your lower back instead of your glutes.' },
  'bw-stepup': { steps: ['Face the bottom stair, hand on the rail.', 'Put your whole foot on the step and drive up through it.', 'Step down with control. Switch legs after your reps.'], avoid: 'Pushing off the floor with the back foot.' },
  'side-plank': { steps: ['Lie on your side, elbow under your shoulder, legs stacked.', 'Lift your hips so your body forms a straight line.', 'Hold, breathing steadily, then switch sides.'], avoid: 'Hips dropping towards the floor or rolling forward.' },
}
