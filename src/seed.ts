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

export const armyExercises: Exercise[] = [
  { id: 'army-run-in-place', name: 'Marche ou course sur place', kind: 'cardio', equipment: 'Sans matériel', description: 'Alterne une allure facile et une allure soutenue sans quitter ta pièce. Monte les genoux juste assez pour garder une foulée souple ; adapte l’intensité à ton souffle.' },
  { id: 'army-wall-sit', name: 'Chaise contre un mur', kind: 'mobility', equipment: 'Sans matériel', description: 'Place le dos et les épaules contre un mur, pieds serrés et stables. Descends vers un angle proche de 90° aux hanches et aux genoux, bras croisés. Respire et arrête si la posture se dégrade.' },
  { id: 'army-back-sweep', name: 'Balayage dorsal au sol', kind: 'strength', equipment: 'Sans matériel', description: 'Allongé sur le ventre au sol, lève légèrement les bras et fais-les glisser lentement de l’avant vers les hanches, omoplates rapprochées. Garde le cou neutre. Ce mouvement prépare le dos mais ne remplace pas des tractions.' },
  { id: 'army-push-up', name: 'Pompes sans matériel', kind: 'strength', equipment: 'Sans matériel', description: 'Corps gainé, mains au sol sous les épaules, descends avec contrôle puis pousse. Pose les genoux au sol pour réduire la difficulté.' },
  { id: 'army-plank', name: 'Gainage au sol', kind: 'mobility', equipment: 'Sans matériel', description: 'Sur les avant-bras et les pointes des pieds, garde le tronc aligné et respire. Pose les genoux au sol si nécessaire.' }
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
export const ARMY_PROGRAM_ID = 'prepa-armee-sans-materiel-3j'

const armyBlock = (exerciseId: string, changes: Partial<WorkoutBlock> = {}): WorkoutBlock => ({
  ...defaultBlock(exerciseId, armyExercises.find(item => item.id === exerciseId)?.kind ?? 'strength'),
  ...changes
})

export const armyProgram = (): Program => ({
  id: ARMY_PROGRAM_ID,
  name: 'Prépa armée · sans matériel',
  description: '3 séances à domicile pour le souffle, le dos et la chaise. Sans haltères, barre, tapis ni vélo. La course sur place ne reproduit pas le Luc Léger sur 20 m ; le travail au sol ne remplace pas les tractions ou le tirage à la poulie.',
  targetMinutes: 35,
  daysPerWeek: 3,
  weekdays: [1, 3, 5],
  sessions: [
    {
      id: makeId(), name: 'Souffle', focus: 'Intervalles pour préparer le Luc Léger',
      blocks: [
        armyBlock('army-run-in-place', { seconds: 300, note: 'Échauffement : marche puis petit trot à une allure facile.' }),
        armyBlock('army-run-in-place', { sets: 8, seconds: 60, restSeconds: 60, note: 'Allure soutenue mais régulière. Marche pendant le repos. Commence par 5 séries si besoin ; ajoute une série quand tu les termines proprement.' }),
        armyBlock('army-wall-sit', { sets: 3, seconds: 30, restSeconds: 75, note: 'Reste stable et mesure ton temps réel. Augmente de 5 à 10 secondes seulement quand tu maîtrises les trois séries.' }),
        armyBlock('army-run-in-place', { seconds: 180, note: 'Retour au calme en marchant sur place.' })
      ]
    },
    {
      id: makeId(), name: 'Dos et force', focus: 'Préparation sans barre aux tractions',
      blocks: [
        armyBlock('army-run-in-place', { seconds: 300, note: 'Échauffement facile.' }),
        armyBlock('army-back-sweep', { sets: 4, reps: 12, restSeconds: 75, note: 'Mouvement lent, omoplates serrées. Sans barre ni poulie, cet exercice ne mesure pas ta capacité aux tractions.' }),
        armyBlock('army-push-up', { sets: 3, reps: 8, restSeconds: 90, note: 'Choisis la variante qui te laisse finir chaque série avec une technique propre.' }),
        armyBlock('army-plank', { sets: 3, seconds: 30, restSeconds: 60 }),
        armyBlock('army-wall-sit', { sets: 3, seconds: 35, restSeconds: 75 }),
        armyBlock('army-run-in-place', { seconds: 180, note: 'Retour au calme, marche lente.' })
      ]
    },
    {
      id: makeId(), name: 'Mix épreuves', focus: 'Souffle, dos et chaise',
      blocks: [
        armyBlock('army-run-in-place', { seconds: 300, note: 'Échauffement facile.' }),
        armyBlock('army-run-in-place', { sets: 6, seconds: 75, restSeconds: 60, note: 'Allure soutenue mais maîtrisée ; marche pendant le repos. Cela prépare l’endurance, sans simuler les bips ni les demi-tours du Luc Léger.' }),
        armyBlock('army-back-sweep', { sets: 3, reps: 12, restSeconds: 75 }),
        armyBlock('army-push-up', { sets: 2, reps: 8, restSeconds: 75 }),
        armyBlock('army-wall-sit', { sets: 2, seconds: 45, restSeconds: 90, note: 'Après quelques semaines, compare ton meilleur temps, sans dépasser 240 secondes pour un essai type épreuve.' }),
        armyBlock('army-run-in-place', { seconds: 180, note: 'Retour au calme en marchant sur place.' })
      ]
    }
  ]
})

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
  return { schemaVersion: 1, catalogVersion: 3, programs: [program, repriseProgram(), armyProgram()], exercises: [...starterExercises, ...armyExercises], logs: [], activeProgramId: program.id, activeWorkout: null }
}
