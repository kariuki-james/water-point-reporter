import type { ReactNode } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { AuthProvider } from './AuthProvider'
import NavBar from './components/NavBar'
import { useRole } from './hooks/useRole'
import { useAuth } from './useAuth'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import WaterPointsAdmin from './pages/WaterPointsAdmin'

function Protected({ children }: { children: ReactNode }) {
  const { token } = useAuth()
  return token ? <>{children}</> : <Navigate to='/login' />
}

function AdminOnly({ children }: { children: ReactNode }) {
  const role = useRole()
  return role === 'ADMIN' ? <>{children}</> : <p>Not authorised</p>
}

function AppNavigation() {
  const { pathname } = useLocation()
  const showNavBar =
    pathname === '/dashboard' || pathname === '/admin/water-points'

  return showNavBar ? <NavBar /> : null
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppNavigation />
        <Routes>
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route
            path='/dashboard'
            element={
              <Protected>
                <Dashboard />
              </Protected>
            }
          />
          <Route
            path='/admin/water-points'
            element={
              <Protected>
                <AdminOnly>
                  <WaterPointsAdmin />
                </AdminOnly>
              </Protected>
            }
          />
          <Route path='*' element={<Navigate to='/dashboard' />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
