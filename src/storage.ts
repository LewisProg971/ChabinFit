import { openDB } from 'idb'
import { starterData } from './seed'
import type { AppData } from './types'

const DB_NAME = 'chabinfit'
const STORE = 'app'

const database = openDB(DB_NAME, 1, {
  upgrade(db) { db.createObjectStore(STORE) }
})

export async function loadData(): Promise<AppData> {
  const db = await database
  const saved = await db.get(STORE, 'state') as AppData | undefined
  if (saved?.schemaVersion === 1 && Array.isArray(saved.programs) && Array.isArray(saved.exercises) && Array.isArray(saved.logs)) return saved
  const initial = starterData()
  await db.put(STORE, initial, 'state')
  return initial
}

export async function saveData(data: AppData) {
  const db = await database
  await db.put(STORE, data, 'state')
}

export function validateBackup(input: unknown): AppData {
  if (!input || typeof input !== 'object') throw new Error('Fichier invalide.')
  const data = input as AppData
  if (data.schemaVersion !== 1 || !Array.isArray(data.programs) || !Array.isArray(data.exercises) || !Array.isArray(data.logs)) {
    throw new Error('Ce fichier ne contient pas une sauvegarde ChabinFit compatible.')
  }
  return data
}
