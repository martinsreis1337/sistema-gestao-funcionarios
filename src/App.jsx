
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Departamentos from './pages/Departamentos'
import Cargos from './pages/Cargos'
import Funcionarios from './pages/Funcionarios'
import Ferias from './pages/Ferias'
import AcessoNegado from './pages/AcessoNegado'
import NaoEncontrado from './pages/NaoEncontrado'

import ProtectedRoute from './routes/ProtectedRoute'
import Layout from './components/Layout'

function App() {
  const { usuario, loading } = useAuth()

  if (loading) {
    return <p>Carregando sistema...</p>
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={usuario ? <Navigate to="/" replace /> : <Login />}
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />

          <Route element={<ProtectedRoute perfilNecessario="admin" />}>
            <Route path="/departamentos" element={<Departamentos />} />
            <Route path="/cargos" element={<Cargos />} />
            <Route path="/funcionarios" element={<Funcionarios />} />
            <Route path="/ferias" element={<Ferias />} />
          </Route>
        </Route>
      </Route>

      <Route path="/acesso-negado" element={<AcessoNegado />} />
      <Route path="*" element={<NaoEncontrado />} />
    </Routes>
  )
}

export default App
