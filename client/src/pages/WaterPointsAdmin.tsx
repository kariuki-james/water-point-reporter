import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from 'react'
import { isAxiosError } from 'axios'
import { api } from '../api'
import '../css/admin.css'

type WaterPointType = 'borehole' | 'well' | 'spring'
type ConfidenceTier = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN'
type LatestStatus = 'WORKING' | 'BROKEN'

interface WaterPoint {
  id: number
  name: string
  type: string
  ward: string
  latitude: number
  longitude: number
  latestStatus: LatestStatus | null
  latestReportedAt: string | null
  confidence: {
    score: number | null
    tier: ConfidenceTier
  }
}

interface FormState {
  name: string
  type: WaterPointType
  ward: string
  latitude: string
  longitude: string
}

const EMPTY_FORM: FormState = {
  name: '',
  type: 'borehole',
  ward: '',
  latitude: '',
  longitude: '',
}

function apiErrorMessage(error: unknown, fallback: string) {
  if (!isAxiosError(error)) return fallback
  const message = (error.response?.data as { message?: string | string[] })
    ?.message
  return Array.isArray(message) ? message.join(', ') : (message ?? fallback)
}

function isWaterPointType(value: string): value is WaterPointType {
  return value === 'borehole' || value === 'well' || value === 'spring'
}

function formatReportedAt(value: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

function formatConfidence(confidence: WaterPoint['confidence']) {
  if (confidence.score === null) return confidence.tier
  return `${confidence.tier} (${confidence.score.toFixed(2)})`
}

export default function WaterPointsAdmin() {
  const [waterPoints, setWaterPoints] = useState<WaterPoint[]>([])
  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM })
  const [editingId, setEditingId] = useState<number | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [error, setError] = useState('')

  const loadWaterPoints = useCallback(async () => {
    try {
      const response = await api.get<WaterPoint[]>('/water-points')
      setWaterPoints(response.data)
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load water points'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // The initial load only updates state after its request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadWaterPoints()
  }, [loadWaterPoints])

  function startCreate() {
    setEditingId(null)
    setForm({ ...EMPTY_FORM })
    setError('')
    setShowForm(true)
  }

  function startEdit(waterPoint: WaterPoint) {
    setEditingId(waterPoint.id)
    setForm({
      name: waterPoint.name,
      type: isWaterPointType(waterPoint.type) ? waterPoint.type : 'borehole',
      ward: waterPoint.ward,
      latitude: String(waterPoint.latitude),
      longitude: String(waterPoint.longitude),
    })
    setError('')
    setShowForm(true)
  }

  function closeForm() {
    setEditingId(null)
    setForm({ ...EMPTY_FORM })
    setShowForm(false)
    setError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const latitude = Number(form.latitude)
    const longitude = Number(form.longitude)
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      setError('Latitude and longitude must be numbers')
      return
    }

    const payload = {
      name: form.name.trim(),
      type: form.type,
      ward: form.ward.trim(),
      latitude,
      longitude,
    }

    setSaving(true)
    try {
      if (editingId === null) {
        await api.post('/water-points', payload)
      } else {
        await api.patch(`/water-points/${editingId}`, payload)
      }

      setEditingId(null)
      setForm({ ...EMPTY_FORM })
      setShowForm(false)
      await loadWaterPoints()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save water point'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(waterPoint: WaterPoint) {
    setError('')
    setDeletingId(waterPoint.id)

    try {
      await api.delete(`/water-points/${waterPoint.id}`)
      setWaterPoints((current) =>
        current.filter((item) => item.id !== waterPoint.id),
      )

      if (editingId === waterPoint.id) {
        setEditingId(null)
        setForm({ ...EMPTY_FORM })
        setShowForm(false)
      }
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not delete water point'))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className='water-points-admin'>
      <header className='page-header water-points-admin__header'>
        <div>
          <h1>Manage Water Points</h1>
          <p className='page-subtitle water-points-admin__subtitle'>
            Create, update and remove water points.
          </p>
        </div>
        <button
          type='button'
          className='btn btn-primary water-points-admin__primary'
          onClick={startCreate}
        >
          New Water Point
        </button>
      </header>

      {showForm && (
        <section className='water-points-admin__panel'>
          <h2>
            {editingId === null
              ? 'New water point'
              : `Edit water point #${editingId}`}
          </h2>
          <form className='water-points-form' onSubmit={handleSubmit}>
            <div className='water-points-form__field'>
              <label htmlFor='water-point-name'>Name</label>
              <input
                id='water-point-name'
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                required
              />
            </div>

            <div className='water-points-form__field'>
              <label htmlFor='water-point-type'>Type</label>
              <select
                id='water-point-type'
                value={form.type}
                onChange={(event) =>
                  setForm({
                    ...form,
                    type: event.target.value as WaterPointType,
                  })
                }
              >
                <option value='borehole'>Borehole</option>
                <option value='well'>Well</option>
                <option value='spring'>Spring</option>
              </select>
            </div>

            <div className='water-points-form__field'>
              <label htmlFor='water-point-ward'>Ward</label>
              <input
                id='water-point-ward'
                value={form.ward}
                onChange={(event) =>
                  setForm({ ...form, ward: event.target.value })
                }
                required
              />
            </div>

            <div className='water-points-form__field'>
              <label htmlFor='water-point-latitude'>Latitude</label>
              <input
                id='water-point-latitude'
                type='number'
                min={-90}
                max={90}
                step='any'
                value={form.latitude}
                onChange={(event) =>
                  setForm({ ...form, latitude: event.target.value })
                }
                required
              />
            </div>

            <div className='water-points-form__field'>
              <label htmlFor='water-point-longitude'>Longitude</label>
              <input
                id='water-point-longitude'
                type='number'
                min={-180}
                max={180}
                step='any'
                value={form.longitude}
                onChange={(event) =>
                  setForm({ ...form, longitude: event.target.value })
                }
                required
              />
            </div>

            <div className='water-points-form__actions'>
              <button
                type='submit'
                className='btn btn-primary'
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId === null
                    ? 'Create'
                    : 'Save changes'}
              </button>
              <button
                type='button'
                className='btn btn-secondary'
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
          {error && (
            <p role='alert' className='error'>
              {error}
            </p>
          )}
        </section>
      )}

      {!showForm && error && (
        <p role='alert' className='error'>
          {error}
        </p>
      )}

      <section className='water-points-admin__panel'>
        {loading ? (
          <p className='loading-state'>Loading water points...</p>
        ) : (
          <div className='table-scroll'>
            <table className='water-points-table'>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Ward</th>
                  <th>Latest Status</th>
                  <th>Last Reported</th>
                  <th>Confidence</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {waterPoints.map((waterPoint) => (
                  <tr key={waterPoint.id}>
                    <td>{waterPoint.name}</td>
                    <td>{waterPoint.type}</td>
                    <td>{waterPoint.ward}</td>
                    <td>
                      <span
                        className={
                          waterPoint.latestStatus
                            ? `water-points-table__status water-points-table__status--${waterPoint.latestStatus.toLowerCase()}`
                            : 'water-points-table__status'
                        }
                      >
                        {waterPoint.latestStatus ?? '—'}
                      </span>
                    </td>
                    <td>{formatReportedAt(waterPoint.latestReportedAt)}</td>
                    <td>
                      <span
                        className={`badge badge-${waterPoint.confidence.tier.toLowerCase()}`}
                      >
                        {formatConfidence(waterPoint.confidence)}
                      </span>
                    </td>
                    <td className='water-points-table__actions'>
                      <button
                        type='button'
                        className='btn btn-secondary'
                        onClick={() => startEdit(waterPoint)}
                      >
                        Edit
                      </button>
                      <button
                        type='button'
                        className='btn btn-danger'
                        onClick={() => void handleDelete(waterPoint)}
                        disabled={deletingId === waterPoint.id}
                      >
                        {deletingId === waterPoint.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {waterPoints.length === 0 && (
              <p className='empty-state water-points-admin__empty'>
                No water points yet.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
