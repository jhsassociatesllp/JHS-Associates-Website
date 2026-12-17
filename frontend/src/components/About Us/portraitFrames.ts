import type { CSSProperties } from 'react'

/*
 * Every leadership photo is framed differently (close-up, half length, full length).
 * For each file: where the head starts, where the chin is (both as a share of the photo's height)
 * and where the middle of the face is (as a share of its width). From these the card gives every
 * person the same head size and position.
 * A photo that is not listed here (a new or replaced one) uses the card's default placement.
 */
const FRAMES: Record<string, [headTop: number, chin: number, faceMiddle: number]> = {
  'Huzefa-Unwala-removebg-preview.webp': [0.143, 0.493, 0.53],
  'Kalpesh-Parmar-removebg-preview.webp': [0.229, 0.529, 0.5],
  'Sharad-Mohata-removebg-preview.webp': [0.143, 0.511, 0.48],
  'Nikhel-Kochhar-removebg-preview.webp': [0.175, 0.486, 0.516],
  'Tasnim-Tankiwala-removebg-preview.webp': [0.171, 0.493, 0.5],
  'Disha Shah-removebg-preview.webp': [0.079, 0.682, 0.5],
  'Dhanlaxmi.webp': [0.054, 0.45, 0.49],
  'Jamal-Chatriwala-removebg-preview.webp': [0.175, 0.532, 0.508],
  'Taher-Pepermintwala-removebg-preview.webp': [0.168, 0.55, 0.49],
  'Sahil-Shah-removebg-preview.webp': [0.05, 0.504, 0.5],
  'Tausif-Shaikh-removebg-preview.webp': [0.171, 0.493, 0.5],
  'Samad-Dhanani-removebg-preview.webp': [0.146, 0.493, 0.5],
  'Amit-more.webp': [0.046, 0.62, 0.475],
  'Dipika-Bisawa.webp': [0.093, 0.56, 0.52],
  'Raj-daburi.webp': [0.064, 0.646, 0.52],
  'Huzefa-mala.webp': [0.054, 0.675, 0.472],
  'Huzefa-kaka.webp': [0.118, 0.425, 0.5],
  'Geethika Ghanta.webp': [0.054, 0.532, 0.486],
  'Jagdish-Solanki-removebg-preview.webp': [0.161, 0.518, 0.52],
  'Narayana-Rao-Malla-removebg-preview.webp': [0.161, 0.5, 0.516],
  'Chandra-Shekaran.webp': [0.064, 0.414, 0.5],
  'Pranal p.webp': [0.029, 0.707, 0.49],
  'NM Pradeep.webp': [0.093, 0.621, 0.5],
  'Tripti mohta.webp': [0.104, 0.532, 0.5],
  'Shreena Parana.webp': [0.071, 0.61, 0.525],
  'Jhankana Patel.webp': [0.086, 0.39, 0.5],
  'Dhaval-Thakkar-removebg-preview.webp': [0.143, 0.5, 0.527],
  'Nidhi-kotecha.webp': [0.104, 0.504, 0.5],
  'Alpesh-Vaniya-removebg-preview.webp': [0.171, 0.504, 0.513],
  'Parth_shah.webp': [0.157, 0.379, 0.53],
  'Virendra-Nayyar-removebg-preview.webp': [0.143, 0.486, 0.508],
  'Viranch-Modi-removebg-preview.webp': [0.157, 0.5, 0.5],
  'Milin-Parekh-removebg-preview.webp': [0.186, 0.486, 0.5],
  'Saurabh-Shah-removebg-preview.webp': [0.161, 0.504, 0.505],
  'Mehul-Shah-removebg-preview.webp': [0.171, 0.507, 0.519],
  'Raj-Shah-removebg-preview.webp': [0.175, 0.514, 0.505],
}

// photos whose background is light grey rather than white: brightened so no box shows
const OFF_WHITE = new Set([
  'Amit-more.webp', 'Dipika-Bisawa.webp', 'Raj-daburi.webp', 'Huzefa-mala.webp', 'Huzefa-kaka.webp',
])

// photos cropped at the shoulders: a wider soft fade hides the straight side edges
const TIGHT_CROP = new Set([
  'Sahil-Shah-removebg-preview.webp', 'Amit-more.webp', 'Raj-daburi.webp', 'Huzefa-mala.webp',
])
const SOFT_SIDES = 'linear-gradient(90deg, transparent, #000 24%, #000 76%, transparent)'

// pixels, measured from the top of the photo panel
const HEAD = 76 // standard head height
const LARGEST_HEAD = 87 // allowed for close-ups, which have little below the chin
const HEAD_TOP = 48
const NAME_PLATE = 194 // the photo must reach at least this far down

export function portraitStyle(image: string): CSSProperties | undefined {
  const file = image.split('/').pop() ?? ''
  const frame = FRAMES[file]
  if (!frame) return undefined
  const [headTop, chin, faceMiddle] = frame
  const face = chin - headTop
  const below = (1 - headTop) / face // how many head heights the photo holds, from the top of the head down

  let head = HEAD
  if (HEAD_TOP + below * head < NAME_PLATE) head = Math.min(LARGEST_HEAD, (NAME_PLATE - HEAD_TOP) / below)
  const top = Math.max(HEAD_TOP, NAME_PLATE - below * head)
  const height = head / face

  return {
    height: Math.round(height),
    top: Math.round(top - headTop * height),
    bottom: 'auto',
    translate: `${(-faceMiddle * 100).toFixed(1)}% 0`,
    ...(OFF_WHITE.has(file) && { filter: 'brightness(1.06)' }),
    ...(TIGHT_CROP.has(file) && { maskImage: SOFT_SIDES, WebkitMaskImage: SOFT_SIDES }),
  }
}
