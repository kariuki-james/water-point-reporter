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

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const res = await api.post('/auth/register', { email, password, name })
      login(res.data.access_token)
      navigate('/dashboard')
    } catch (err) {
      setError(
        errorMessage(err, 'Could not register — email may already be in use'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className='auth-form' onSubmit={handleSubmit}>
      <h1>Register</h1>
      {error && <p role='alert' className='error'>{error}</p>}
      <label htmlFor='register-name'>Name</label>
      <input
        id='register-name'
        autoComplete='name'
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />
      <label htmlFor='register-email'>Email</label>
      <input
        id='register-email'
        type='email'
        autoComplete='email'
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <label htmlFor='register-password'>Password (min 8 characters)</label>
      <input
        id='register-password'
        type='password'
        autoComplete='new-password'
        minLength={8}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />
      <button type='submit' className='btn btn-primary' disabled={submitting}>
        {submitting ? 'Registering...' : 'Register'}
      </button>
      <p>
        Already have an account? <Link to='/login'>Log in</Link>
      </p>
    </form>
  )
}
