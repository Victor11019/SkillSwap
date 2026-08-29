import { SimpleHeader } from '@/widgets/SimpleHeader'
import { Outlet } from 'react-router-dom'


export const AuthLayout = () => (
  <div className="auth-layout">
    <SimpleHeader />
    <main>
      <Outlet />
    </main>
  </div>
)
