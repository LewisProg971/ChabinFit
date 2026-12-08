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

const repriseBlock = (exerciseId: string, changes: Partial<WorkoutBlock> = {}): WorkoutBlock => ({
  ...defaultBlock(exerciseId, starterExercises.find(item => item.id === exerciseId)?.kind ?? 'strength'),
  ...changes
})

export const REPRISE_PROGRAM_ID = 'reprise-progressive-2j'

export const repriseProgram = (): Program => ({
  id: REPRISE_PROGRAM_ID,
  name: 'Reprise progressive',
  description: 'Deux séances corps entier de 45 min, avec haltères, tapis et vélo. Commence léger et adapte chaque série à ton niveau.',
  targetMinutes: 45,
  daysPerWeek: 2,
  weekdays: [2, 5],
  sessions: [
    {
      id: makeId(),
      name: 'Séance A',
      focus: 'Jambes, poussée, dos et vélo',
      blocks: [
        repriseBlock('bike', { seconds: 300, note: 'Échauffement tranquille. Tu dois pouvoir parler en pédalant.' }),
        repriseBlock('squat-goblet', { sets: 2, reps: 10, restSeconds: 75, note: 'Choisis une charge légère et garde une amplitude confortable.' }),
        repriseBlock('floor-press', { sets: 2, reps: 10, restSeconds: 75 }),
        repriseBlock('row-dumbbell', { sets: 2, reps: 10, restSeconds: 75, note: 'Compte les répétitions de chaque côté.' }),
        repriseBlock('plank', { seconds: 30 }),
        repriseBlock('bike', { seconds: 720, note: 'Rythme régulier et confortable.' }),
        repriseBlock('stretch', { seconds: 180, note: 'Termine par quelques mouvements doux, sans forcer.' })
      ]
    },
    {
      id: makeId(),
      name: 'Séance B',
      focus: 'Hanches, fentes, épaules et vélo',
      blocks: [
        repriseBlock('bike', { seconds: 300, note: 'Échauffement tranquille. Tu dois pouvoir parler en pédalant.' }),
        repriseBlock('rdl', { sets: 2, reps: 10, restSeconds: 75 }),
        repriseBlock('lunge', { sets: 2, reps: 8, restSeconds: 75, note: 'Huit répétitions de chaque côté. Sans haltères si nécessaire.' }),
        repriseBlock('shoulder-press', { sets: 2, reps: 10, restSeconds: 75, note: 'Choisis une charge qui te laisse finir avec une bonne technique.' }),
        repriseBlock('push-up', { sets: 2, reps: 8, restSeconds: 75, note: 'Sur les genoux ou les mains surélevées si nécessaire.' }),
        repriseBlock('bike', { seconds: 720, note: 'Rythme régulier et confortable.' }),
        repriseBlock('stretch', { seconds: 180, note: 'Termine par quelques mouvements doux, sans forcer.' })
      ]
    }
  ]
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
  return { schemaVersion: 1, catalogVersion: 2, programs: [program, repriseProgram()], exercises: starterExercises, logs: [], activeProgramId: program.id, activeWorkout: null }
}
