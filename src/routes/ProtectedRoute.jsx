
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function ProtectedRoute({ perfilNecessario }) {
  const { usuario, perfil, loading } = useAuth()

  if (loading) {
    return <p>Carregando...</p>
  }

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  if (perfilNecessario && perfil?.perfil !== perfilNecessario) {
    return <Navigate to="/acesso-negado" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
