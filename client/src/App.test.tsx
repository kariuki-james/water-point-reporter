import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'

describe('App routes', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/')
  })

  it('redirects unauthenticated users to the login page', async () => {
    render(<App />)

    expect(
      await screen.findByRole('heading', { name: 'Log in' }),
    ).toBeInTheDocument()
  })

  it('shows the dashboard for a stored token', async () => {
    localStorage.setItem('token', 'stored-token')

    render(<App />)

    expect(
      await screen.findByRole('heading', { name: 'Water Point Reporter' }),
    ).toBeInTheDocument()
  })
})
