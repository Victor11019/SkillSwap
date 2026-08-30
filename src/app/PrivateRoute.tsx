import { isRealAuth } from '@/features/auth/model/authUtils'
import { ROUTES } from '@/shared/lib/constants'
import type { FC, ReactElement } from 'react'
import { Navigate, useLocation, type Location } from 'react-router-dom'

interface PrivateRouteProps {
  onlyUnAuth?: boolean
  children: ReactElement
}

type RouteState = {
  from?: Location
}

function getReturnPath(from?: Location): string {
  return from ? `${from.pathname}${from.search}${from.hash}` : ROUTES.HOME
}

export const PrivateRoute: FC<PrivateRouteProps> = ({ onlyUnAuth = false, children }) => {
  const location = useLocation()

  if (!onlyUnAuth && !isRealAuth()) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  if (onlyUnAuth && isRealAuth()) {
    const from = (location.state as RouteState | null)?.from
    return <Navigate to={getReturnPath(from)} replace />
  }

  return children
}
