import { Link } from 'react-router-dom'
import { useRole } from '../hooks/useRole'
import { useAuth } from '../useAuth'

export default function Dashboard() {
  const { logout } = useAuth()
  const role = useRole()

  return (
    <div>
      <h1>Water Point Reporter</h1>
      <p>Logged in. Water point reporting is not implemented yet.</p>
      {role === 'ADMIN' && (
        <p>
          <Link to='/admin/water-points'>Manage Water Points</Link>
        </p>
      )}
      <button type='button' onClick={logout}>
        Log out
      </button>
    </div>
  )
}
