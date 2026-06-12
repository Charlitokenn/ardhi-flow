import { useAuth } from '@clerk/react'
import { Outlet, Navigate } from 'react-router-dom'
import { Spinner } from '@renderer/components/spinner'

export default function PublicLayout() {
  const { isLoaded, isSignedIn } = useAuth()

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-secondary">
        <Spinner variant="logo-icon" className="animate-pulse size-24" />
      </div>
    )
  }

  if (isSignedIn) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
