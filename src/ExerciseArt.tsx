import type { ExerciseKind } from './types'

type Props = {
  exerciseId: string
  name: string
  kind: ExerciseKind
  className?: string
  imageDataUrl?: string
}

const photos: Record<string, string> = {
  'squat-goblet': '/exercises/squat-goblet.png',
  'push-up': '/exercises/push-up.png',
  'row-dumbbell': '/exercises/row-dumbbell.png',
  lunge: '/exercises/lunge.png',
  'floor-press': '/exercises/floor-press.png',
  rdl: '/exercises/rdl.png',
  'shoulder-press': '/exercises/shoulder-press.png',
  plank: '/exercises/plank.png',
  bike: '/exercises/bike.png',
  stretch: '/exercises/stretch.png'
}

const fallback: Record<ExerciseKind, string> = {
  strength: photos['squat-goblet'],
  cardio: photos.bike,
  mobility: photos.stretch
}

export default function ExerciseArt({ exerciseId, name, kind, className = '', imageDataUrl }: Props) {
  const specific = imageDataUrl || photos[exerciseId]
  return <img
    className={`exercise-art ${className}`}
    src={specific || fallback[kind]}
    alt={specific ? `Exercice : ${name}` : `Photo illustrative pour ${name}`}
    loading="lazy"
    decoding="async"
  />
}
