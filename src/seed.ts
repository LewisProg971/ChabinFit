import type { AppData, Exercise, ExerciseKind, Program, SessionTemplate, WorkoutBlock } from './types'
import { makeId } from './types'

export const starterExercises: Exercise[] = [
  { id: 'squat-goblet', name: 'Squat gobelet', kind: 'strength', equipment: 'Haltères', description: 'Tiens un haltère contre la poitrine. Descends à l’amplitude confortable, puis pousse dans le sol pour remonter.' },
  { id: 'push-up', name: 'Pompes', kind: 'strength', equipment: 'Tapis', description: 'Garde le corps gainé. Pose les genoux ou surélève les mains si nécessaire.' },
  { id: 'row-dumbbell', name: 'Rowing avec haltère', kind: 'strength', equipment: 'Haltères', description: 'Dos stable, tire le coude vers la hanche. Compte les répétitions de chaque côté.' },
  { id: 'lunge', name: 'Fentes arrière', kind: 'strength', equipment: 'Haltères', description: 'Recule un pied et fléchis les deux jambes. Alterne les côtés à ton rythme.' },
  { id: 'floor-press', name: 'Développé au sol', kind: 'strength', equipment: 'Haltères', description: 'Allongé sur le tapis, pousse les haltères vers le haut, puis redescends avec contrôle.' },
  { id: 'rdl', name: 'Soulevé de terre roumain', kind: 'strength', equipment: 'Haltères', description: 'Garde les haltères près des jambes. Recule les hanches en conservant le dos stable.' },
  { id: 'shoulder-press', name: 'Développé épaules', kind: 'strength', equipment: 'Haltères', description: 'Pousse les haltères au-dessus de la tête sans cambrer exagérément.' },
  { id: 'plank', name: 'Gainage', kind: 'mobility', equipment: 'Tapis', description: 'Appuie-toi sur les avant-bras. Respire en gardant le corps aligné.' },
  { id: 'bike', name: 'Vélo', kind: 'cardio', equipment: 'Vélo', description: 'Pédale à une intensité que tu peux maintenir. Ajuste la résistance selon ton énergie.' },
  { id: 'stretch', name: 'Étirements libres', kind: 'mobility', equipment: 'Tapis', description: 'Prends le temps de relâcher les zones travaillées, sans forcer une amplitude douloureuse.' }
]

export const defaultBlock = (exerciseId: string, kind: ExerciseKind): WorkoutBlock => ({
  id: makeId(),
  exerciseId,
  sets: kind === 'cardio' ? 1 : kind === 'mobility' ? 1 : 3,
  reps: kind === 'strength' ? 10 : 0,
  seconds: kind === 'cardio' ? 1200 : kind === 'mobility' ? 60 : 0,
  restSeconds: kind === 'strength' ? 75 : 0,
  weightKg: 0,
  note: ''
})

const session = (name: string, focus: string, exerciseIds: string[]): SessionTemplate => ({
  id: makeId(),
  name,
  focus,
  blocks: exerciseIds.map(id => defaultBlock(id, starterExercises.find(item => item.id === id)?.kind ?? 'strength'))
})

export const starterProgram = (): Program => ({
  id: makeId(),
  name: 'Fondations maison',
  description: 'Trois séances de renforcement et de vélo, entièrement adaptables à ton rythme.',
  targetMinutes: 60,
  daysPerWeek: 3,
  weekdays: [1, 3, 5],
  sessions: [
    session('Séance A', 'Corps entier · poussée', ['squat-goblet', 'push-up', 'row-dumbbell', 'plank', 'bike']),
    session('Séance B', 'Corps entier · jambes', ['rdl', 'floor-press', 'lunge', 'plank', 'bike']),
    session('Séance C', 'Corps entier · équilibre', ['squat-goblet', 'shoulder-press', 'row-dumbbell', 'stretch', 'bike'])
  ]
})

export const starterData = (): AppData => {
  const program = starterProgram()
  return { schemaVersion: 1, programs: [program], exercises: starterExercises, logs: [], activeProgramId: program.id, activeWorkout: null }
}
