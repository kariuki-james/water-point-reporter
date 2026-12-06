import '../css/nav.css'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'
import { useRole } from '../hooks/useRole'
import { useAuth } from '../useAuth'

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

function WaterDropIcon() {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      focusable='false'
    >
      <path d='M12 2.7s6.5 7.1 6.5 12a6.5 6.5 0 0 1-13 0c0-4.9 6.5-12 6.5-12Z' />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      focusable='false'
    >
      <circle cx='12' cy='12' r='4' />
      <path d='M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42' />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      focusable='false'
    >
      <path d='M20.5 15.4A8.5 8.5 0 0 1 8.6 3.5 8.5 8.5 0 1 0 20.5 15.4Z' />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      aria-hidden='true'
      focusable='false'
    >
      <path d='M4 6h16M4 12h16M4 18h16' />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      aria-hidden='true'
      focusable='false'
    >
      <path d='m6 6 12 12M18 6 6 18' />
    </svg>
  )
}

export default function NavBar() {
  const { token, logout } = useAuth()
  const role = useRole()
  const { theme, toggle } = useTheme()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const email = emailFromToken(token)
  const isAdmin = role === 'ADMIN'
  const isDashboard = pathname === '/dashboard'
  const isAdminPage = pathname === '/admin/water-points'
  const nextThemeLabel =
    theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className='nav'>
      <div className='nav__inner'>
        <Link className='nav__brand' to='/dashboard'>
          <WaterDropIcon />
          <span className='nav__brand-name'>Water Point Reporter</span>
        </Link>

        <nav className='nav__links' aria-label='Primary'>
          <Link
            className='nav__link'
            to='/dashboard'
            aria-current={isDashboard ? 'page' : undefined}
          >
            Dashboard
          </Link>
          {isAdmin && (
            <Link
              className='nav__link'
              to='/admin/water-points'
              aria-current={isAdminPage ? 'page' : undefined}
            >
              Manage Water Points
            </Link>
          )}
        </nav>

        <div className='nav__actions'>
          <button
            type='button'
            className='btn-icon nav__theme-toggle'
            onClick={toggle}
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <span className='nav__email'>{email ?? 'Signed in'}</span>
          <button
            type='button'
            className='btn btn-secondary nav__logout'
            onClick={logout}
          >
            Log out
          </button>
        </div>

        <button
          type='button'
          className='btn-icon nav__menu-toggle'
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls='nav-menu'
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {menuOpen && (
        <div className='nav__mobile-menu' id='nav-menu'>
          <nav className='nav__mobile-links' aria-label='Primary mobile'>
            <Link
              className='nav__link'
              to='/dashboard'
              aria-current={isDashboard ? 'page' : undefined}
              onClick={closeMenu}
            >
              Dashboard
            </Link>
            {isAdmin && (
              <Link
                className='nav__link'
                to='/admin/water-points'
                aria-current={isAdminPage ? 'page' : undefined}
                onClick={closeMenu}
              >
                Manage Water Points
              </Link>
            )}
          </nav>

          <div className='nav__mobile-actions'>
            <button
              type='button'
              className='btn-icon nav__theme-toggle nav__mobile-toggle'
              onClick={toggle}
              aria-label={nextThemeLabel}
              title={nextThemeLabel}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <span className='nav__email'>{email ?? 'Signed in'}</span>
            <button
              type='button'
              className='btn btn-secondary'
              onClick={logout}
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
