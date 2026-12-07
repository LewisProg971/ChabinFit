import { useMemo, useState } from 'react'
import { Activity, TrendingUp } from 'lucide-react'
import type { Exercise, WorkoutLog } from './types'
import { formatDate, formatDuration } from './types'

type Point = { date: string; value: number; weight: number; reps: number; seconds: number }

export default function ProgressPanel({ logs, exercises }: { logs: WorkoutLog[]; exercises: Exercise[] }) {
  const exercisedIds = useMemo(() => new Set(logs.flatMap(log => log.results.map(result => result.exerciseId))), [logs])
  const available = exercises.filter(exercise => exercisedIds.has(exercise.id))
  const [selectedId, setSelectedId] = useState('')
  const exercise = available.find(item => item.id === selectedId) ?? available[0]
  const points = useMemo<Point[]>(() => {
    if (!exercise) return []
    return [...logs].reverse().flatMap(log => {
      const results = log.results.filter(result => result.exerciseId === exercise.id)
      if (!results.length) return []
      const best = exercise.kind === 'strength'
        ? results.reduce((a, b) => (b.weightKg > a.weightKg || (b.weightKg === a.weightKg && b.reps > a.reps)) ? b : a)
        : results.reduce((a, b) => b.seconds > a.seconds ? b : a)
      return [{ date: log.endedAt, value: exercise.kind === 'strength' ? best.reps : best.seconds, weight: best.weightKg, reps: best.reps, seconds: best.seconds }]
    })
  }, [logs, exercise])
  if (!exercise || !points.length) return null
  const recent = points.slice(-7)
  const last = points.at(-1)!
  const best = exercise.kind === 'strength'
    ? points.reduce((a, b) => (b.weight > a.weight || (b.weight === a.weight && b.reps > a.reps)) ? b : a)
    : points.reduce((a, b) => b.seconds > a.seconds ? b : a)
  const max = Math.max(1, ...recent.map(point => point.value))
  const display = (point: Point) => exercise.kind === 'strength'
    ? `${point.reps} rép.${point.weight > 0 ? ` · ${point.weight} kg` : ''}`
    : formatDuration(point.seconds)

  return <section className="progress-panel">
    <div className="progress-panel-heading"><div><span className="eyebrow small">ÉVOLUTION PAR EXERCICE</span><h2>Ta progression</h2></div><label className="progress-select">Exercice<select value={exercise.id} onChange={event => setSelectedId(event.target.value)}>{available.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label></div>
    <div className="progress-summary"><div><Activity size={17} /><span>Dernière fois</span><strong>{display(last)}</strong><small>{formatDate(last.date)}</small></div><div><TrendingUp size={17} /><span>Meilleur résultat</span><strong>{display(best)}</strong><small>{formatDate(best.date)}</small></div></div>
    <div className="progress-chart" aria-label={`Résultats récents pour ${exercise.name}`}>
      {recent.map((point, index) => <div className="progress-bar-column" key={`${point.date}-${index}`} title={`${formatDate(point.date)} : ${display(point)}`}><span className="progress-bar" style={{ height: `${Math.max(12, point.value / max * 100)}%` }} /><small>{new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit' }).format(new Date(point.date))}</small></div>)}
    </div>
    <p className="progress-note">Le graphique suit les répétitions ou la durée. Pour la force, compare aussi le poids indiqué dans les résultats.</p>
  </section>
}
