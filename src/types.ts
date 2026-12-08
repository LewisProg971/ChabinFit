export type ExerciseKind = 'strength' | 'cardio' | 'mobility'
export type Equipment = 'Haltères' | 'Tapis' | 'Vélo' | 'Sans matériel' | 'Autre'

export interface Exercise {
  id: string
  name: string
  kind: ExerciseKind
  equipment: Equipment
  description: string
  custom?: boolean
  imageDataUrl?: string
}

export interface WorkoutBlock {
  id: string
  exerciseId: string
  sets: number
  reps: number
  seconds: number
  restSeconds: number
  weightKg: number
  note: string
}

export interface SessionTemplate {
  id: string
  name: string
  focus: string
  blocks: WorkoutBlock[]
}

export interface Program {
  id: string
  name: string
  description: string
  targetMinutes: number
  daysPerWeek: number
  weekdays?: number[]
  sessions: SessionTemplate[]
}

export interface SetResult {
  id: string
  blockId: string
  exerciseId: string
  setNumber: number
  reps: number
  seconds: number
  weightKg: number
  completedAt: string
}

export interface ActiveWorkout {
  programId: string
  sessionId: string
  startedAt: string
  blockIndex: number
  setIndex: number
  results: SetResult[]
  timer?: { mode: 'exercise' | 'rest'; endsAt: number }
}

export interface WorkoutLog {
  id: string
  programId?: string
  sessionId?: string
  programName: string
  sessionName: string
  startedAt: string
  endedAt: string
  results: SetResult[]
}

export interface AppData {
  schemaVersion: 1
  catalogVersion?: number
  programs: Program[]
  exercises: Exercise[]
  logs: WorkoutLog[]
  activeProgramId: string
  activeWorkout: ActiveWorkout | null
}

export const makeId = () => crypto.randomUUID()

export const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
}

export const formatDate = (iso: string) => new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso))
