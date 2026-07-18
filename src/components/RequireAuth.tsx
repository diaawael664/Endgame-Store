import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LoadingState } from './StateViews'

// Gate for authenticated-only routes. While the session check is in flight we
// show a loader; if unauthenticated we redirect to /login, remembering where
// the user was headed so we can send them back after they sign in.
export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingState label="Checking your session…" />
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return <>{children}</>
}
