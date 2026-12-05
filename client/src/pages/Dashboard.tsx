import { useAuth } from '../useAuth'

export default function Dashboard() {
  const { logout } = useAuth()
  return (
    <div>
      <h1>Water Point Reporter</h1>
      <p>Logged in. Water point reporting is not implemented yet.</p>
      <button type='button' onClick={logout}>
        Log out
      </button>
    </div>
  )
}
