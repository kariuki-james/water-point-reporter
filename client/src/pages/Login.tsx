import { useState, type FormEvent } from 'react'
import { isAxiosError } from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import '../css/app.css'
import { useAuth } from '../useAuth'

function errorMessage(error: unknown, fallback: string) {
  if (!isAxiosError(error)) return fallback
  const message = (error.response?.data as { message?: string | string[] })
    ?.message
  return Array.isArray(message) ? message[0] : (message ?? fallback)
}

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const res = await api.post('/auth/login', { email, password })
      login(res.data.access_token)
      navigate('/dashboard')
    } catch (err) {
      setError(errorMessage(err, 'Invalid email or password'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className='auth-form' onSubmit={handleSubmit}>
      <h1>Log in</h1>
      {error && <p role='alert' className='error'>{error}</p>}
      <label htmlFor='login-email'>Email</label>
      <input
        id='login-email'
        type='email'
        autoComplete='email'
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <label htmlFor='login-password'>Password</label>
      <input
        id='login-password'
        type='password'
        autoComplete='current-password'
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />
      <button type='submit' className='btn btn-primary' disabled={submitting}>
        {submitting ? 'Logging in...' : 'Log in'}
      </button>
      <p>
        No account? <Link to='/register'>Register</Link>
      </p>
    </form>
  )
}
