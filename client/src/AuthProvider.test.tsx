import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from './AuthProvider'
import { AUTH_LOGOUT_EVENT } from './auth-events'
import { useAuth } from './useAuth'

function Probe() {
  const { token, login, logout } = useAuth()
  return (
    <div>
      <span data-testid='token'>{token ?? 'none'}</span>
      <button type='button' onClick={() => login('stored-token')}>
        Login
      </button>
      <button type='button' onClick={logout}>
        Logout
      </button>
    </div>
  )
}

describe('AuthProvider', () => {
  it('persists login and clears it on logout', async () => {
    const user = userEvent.setup()
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )

    expect(screen.getByTestId('token')).toHaveTextContent('none')

    await user.click(screen.getByRole('button', { name: 'Login' }))
    expect(screen.getByTestId('token')).toHaveTextContent('stored-token')
    expect(localStorage.getItem('token')).toBe('stored-token')

    await user.click(screen.getByRole('button', { name: 'Logout' }))
    expect(screen.getByTestId('token')).toHaveTextContent('none')
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('clears the token when the API dispatches a logout event', async () => {
    const user = userEvent.setup()
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Login' }))

    act(() => {
      window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT))
    })

    expect(screen.getByTestId('token')).toHaveTextContent('none')
    expect(localStorage.getItem('token')).toBeNull()
  })
})
