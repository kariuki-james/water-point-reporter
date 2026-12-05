import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from 'react'
import { isAxiosError } from 'axios'
import { Link } from 'react-router-dom'
import { api } from '../api'
import WaterPointsMap, {
  type WaterPoint,
} from '../components/WaterPointsMap'
import { useRole } from '../hooks/useRole'
import { timeAgo } from '../lib/timeAgo'
import { useAuth } from '../useAuth'
import './Dashboard.css'

type ReportStatus = 'WORKING' | 'BROKEN'

interface Report {
  id: number
  status: ReportStatus
  note: string | null
  userId: number
  waterPointId: number
  createdAt: string
}

interface Feedback {
  kind: 'success' | 'error'
  message: string
}

function apiErrorMessage(error: unknown, fallback: string) {
  if (!isAxiosError(error)) return fallback
  const message = (error.response?.data as { message?: string | string[] })
    ?.message
  return Array.isArray(message) ? message.join(', ') : (message ?? fallback)
}

function emailFromToken(token: string | null): string | null {
  if (!token) return null

  try {
    const payload = token.split('.')[1]
    if (!payload) return null

    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const decoded: unknown = JSON.parse(atob(padded))

    if (typeof decoded !== 'object' || decoded === null) return null

    const email = (decoded as Record<string, unknown>).email
    return typeof email === 'string' ? email : null
  } catch {
    return null
  }
}

function statusDotClass(status: ReportStatus | null) {
  if (status === 'WORKING') {
    return 'dashboard-card__dot dashboard-card__dot--working'
  }
  if (status === 'BROKEN') {
    return 'dashboard-card__dot dashboard-card__dot--broken'
  }
  return 'dashboard-card__dot'
}

function focusWaterPoint(id: number) {
  const card = document.getElementById(`water-point-card-${id}`)
  card?.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
}

export default function Dashboard() {
  const { token, logout } = useAuth()
  const role = useRole()
  const email = emailFromToken(token)

  const [waterPoints, setWaterPoints] = useState<WaterPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [reportingId, setReportingId] = useState<number | null>(null)
  const [reportStatus, setReportStatus] = useState<ReportStatus>('WORKING')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<Record<number, Feedback>>({})

  const [historyId, setHistoryId] = useState<number | null>(null)
  const [history, setHistory] = useState<Report[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')

  const loadWaterPoints = useCallback(async () => {
    try {
      const response = await api.get<WaterPoint[]>('/water-points')
      setWaterPoints(response.data)
      setLoadError('')
    } catch (err) {
      setLoadError(apiErrorMessage(err, 'Could not load water points'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadWaterPoints()
  }, [loadWaterPoints])

  const loadHistory = useCallback(async (waterPointId: number) => {
    setHistoryLoading(true)
    setHistoryError('')

    try {
      const response = await api.get<Report[]>(
        `/water-points/${waterPointId}/reports`,
      )
      setHistory(response.data)
    } catch (err) {
      setHistoryError(apiErrorMessage(err, 'Could not load report history'))
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  function openReportForm(waterPointId: number) {
    setReportingId(waterPointId)
    setReportStatus('WORKING')
    setNote('')
    setFeedback((current) => {
      const next = { ...current }
      delete next[waterPointId]
      return next
    })
  }

  function toggleHistory(waterPointId: number) {
    if (historyId === waterPointId) {
      setHistoryId(null)
      return
    }

    setHistoryId(waterPointId)
    setHistory([])
    void loadHistory(waterPointId)
  }

  async function handleSubmitReport(
    event: FormEvent<HTMLFormElement>,
    waterPointId: number,
  ) {
    event.preventDefault()
    setSubmitting(true)

    const trimmedNote = note.trim()
    const payload: { status: ReportStatus; note?: string } = {
      status: reportStatus,
    }
    if (trimmedNote) payload.note = trimmedNote

    try {
      await api.post(`/water-points/${waterPointId}/reports`, payload)
      setFeedback((current) => ({
        ...current,
        [waterPointId]: {
          kind: 'success',
          message: 'Report submitted.',
        },
      }))
      setReportingId(null)
      setNote('')
      await loadWaterPoints()

      if (historyId === waterPointId) {
        await loadHistory(waterPointId)
      }
    } catch (err) {
      setFeedback((current) => ({
        ...current,
        [waterPointId]: {
          kind: 'error',
          message: apiErrorMessage(err, 'Could not submit report'),
        },
      }))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className='dashboard'>
      <header className='dashboard__topbar'>
        <div className='dashboard__heading'>
          <h1>Water Point Reporter</h1>
          {role === 'ADMIN' && (
            <Link className='dashboard__admin-link' to='/admin/water-points'>
              Manage Water Points
            </Link>
          )}
        </div>
        <div className='dashboard__user'>
          <span className='dashboard__email'>{email ?? 'Signed in'}</span>
          <button
            type='button'
            className='dashboard__button dashboard__button--secondary'
            onClick={logout}
          >
            Log out
          </button>
        </div>
      </header>

      {loadError && (
        <p role='alert' className='error'>
          {loadError}
        </p>
      )}

      {loading ? (
        <p>Loading water points...</p>
      ) : waterPoints.length === 0 ? (
        <p>No water points found.</p>
      ) : (
        <>
          <div
            className='dashboard__map'
            style={{ height: 400, width: '100%' }}
          >
            <WaterPointsMap
              points={waterPoints}
              onSelect={focusWaterPoint}
            />
          </div>
          <section className='dashboard__grid'>
            {waterPoints.map((waterPoint) => {
              const cardFeedback = feedback[waterPoint.id]

              return (
                <article
                  key={waterPoint.id}
                  id={`water-point-card-${waterPoint.id}`}
                  className='dashboard-card'
                >
                  <div className='dashboard-card__header'>
                    <div>
                      <h2>{waterPoint.name}</h2>
                      <p className='dashboard-card__meta'>
                        <span>{waterPoint.type}</span>
                        <span> · </span>
                        <span>{waterPoint.ward}</span>
                      </p>
                    </div>
                    <span
                      className={`dashboard-card__confidence dashboard-card__confidence--${waterPoint.confidence.tier.toLowerCase()}`}
                    >
                      {waterPoint.confidence.tier}
                    </span>
                  </div>

                  <div className='dashboard-card__status'>
                    <span
                      className={statusDotClass(waterPoint.latestStatus)}
                      role='img'
                      aria-label={`Status: ${waterPoint.latestStatus ?? 'unknown'}`}
                    />
                    <span className='dashboard-card__status-label'>
                      {waterPoint.latestStatus ?? 'No status'}
                    </span>
                  </div>

                  <p className='dashboard-card__reported'>
                    {waterPoint.latestReportedAt
                      ? `Last reported: ${timeAgo(waterPoint.latestReportedAt)}`
                      : 'No reports yet'}
                  </p>

                  <p className='dashboard-card__confidence-line'>
                    Confidence:{' '}
                    {waterPoint.confidence.score === null
                      ? 'No reports yet'
                      : `${waterPoint.confidence.tier} (${waterPoint.confidence.score.toFixed(2)})`}
                  </p>

                  <div className='dashboard-card__actions'>
                    <button
                      type='button'
                      className='dashboard__button'
                      onClick={() => openReportForm(waterPoint.id)}
                    >
                      Report status
                    </button>
                    <button
                      type='button'
                      className='dashboard__button dashboard__button--secondary'
                      onClick={() => toggleHistory(waterPoint.id)}
                    >
                      History
                    </button>
                  </div>

                  {cardFeedback && (
                    <p
                      role={cardFeedback.kind === 'error' ? 'alert' : 'status'}
                      className={
                        cardFeedback.kind === 'error'
                          ? 'dashboard-card__feedback error'
                          : 'dashboard-card__feedback dashboard-card__feedback--success'
                      }
                    >
                      {cardFeedback.message}
                    </p>
                  )}

                  {reportingId === waterPoint.id && (
                    <form
                      className='dashboard-report-form'
                      onSubmit={(event) =>
                        void handleSubmitReport(event, waterPoint.id)
                      }
                    >
                      <fieldset className='dashboard-report-form__statuses'>
                        <legend>Status</legend>
                        <label className='dashboard-report-form__radio'>
                          <input
                            type='radio'
                            name={`status-${waterPoint.id}`}
                            value='WORKING'
                            checked={reportStatus === 'WORKING'}
                            onChange={() => setReportStatus('WORKING')}
                          />
                          WORKING
                        </label>
                        <label className='dashboard-report-form__radio'>
                          <input
                            type='radio'
                            name={`status-${waterPoint.id}`}
                            value='BROKEN'
                            checked={reportStatus === 'BROKEN'}
                            onChange={() => setReportStatus('BROKEN')}
                          />
                          BROKEN
                        </label>
                      </fieldset>

                      <label htmlFor={`report-note-${waterPoint.id}`}>
                        Note (optional)
                      </label>
                      <textarea
                        id={`report-note-${waterPoint.id}`}
                        maxLength={500}
                        rows={3}
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                      />

                      <div className='dashboard-report-form__actions'>
                        <button type='submit' disabled={submitting}>
                          {submitting ? 'Submitting...' : 'Submit report'}
                        </button>
                        <button
                          type='button'
                          className='dashboard__button dashboard__button--secondary'
                          onClick={() => setReportingId(null)}
                          disabled={submitting}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {historyId === waterPoint.id && (
                    <section className='dashboard-history'>
                      <h3>Last 20 reports</h3>
                      {historyLoading ? (
                        <p>Loading history...</p>
                      ) : historyError ? (
                        <p role='alert' className='error'>
                          {historyError}
                        </p>
                      ) : history.length === 0 ? (
                        <p>No reports yet.</p>
                      ) : (
                        <ul className='dashboard-history__list'>
                          {history.map((report) => (
                            <li
                              key={report.id}
                              className='dashboard-history__item'
                            >
                              <div className='dashboard-history__meta'>
                                <span
                                  className={`dashboard-history__status dashboard-history__status--${report.status.toLowerCase()}`}
                                >
                                  {report.status}
                                </span>
                                <span>{timeAgo(report.createdAt)}</span>
                              </div>
                              {report.note && (
                                <p className='dashboard-history__note'>
                                  {report.note}
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  )}
                </article>
              )
            })}
          </section>
        </>
      )}
    </div>
  )
}
