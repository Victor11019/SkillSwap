import { getAuthUser } from "@/features/auth/model/authUtils";
import { FC, ReactElement } from "react";
import { Navigate, useLocation } from "react-router-dom";

interface PrivateRouteProps {
  onlyUnAuth?: boolean,
  children: ReactElement
}

export const PrivateRoute: FC<PrivateRouteProps> = ({
  onlyUnAuth = false,
  children
}) => {
  const location = useLocation()
  if (!onlyUnAuth && !getAuthUser()) {
    return <Navigate to='/login' state={{ from: location }} replace />
  }
  if (onlyUnAuth && getAuthUser()) {
    return (
      <Navigate
        to={(location.state as { from?: Location })?.from?.pathname || '/'}
        replace
      />
    )
  }
  return children
}
