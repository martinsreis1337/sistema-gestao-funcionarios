
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  BriefcaseBusiness,
  Users,
  CalendarDays,
  LogOut,
  X,
} from 'lucide-react'
import { supabase } from '../services/supabase'
import { useAuth } from '../contexts/AuthContext'

function Sidebar({ aberto, fechar }) {
  const navigate = useNavigate()
  const { perfil } = useAuth()

  const administrador = perfil?.perfil === 'admin'

  async function sair() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Erro ao sair:', error.message)
      return
    }

    navigate('/login')
  }

  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/departamentos', label: 'Departamentos', icon: Building2, admin: true },
    { to: '/cargos', label: 'Cargos', icon: BriefcaseBusiness, admin: true },
    { to: '/funcionarios', label: 'Funcionários', icon: Users, admin: true },
    { to: '/ferias', label: 'Férias', icon: CalendarDays },
  ]

  const linksVisiveis = links.filter(
    (link) => !link.admin || administrador
  )

  return (
    <>
      {aberto && (
        <button
          className="sidebar-overlay"
          onClick={fechar}
          aria-label="Fechar menu"
        />
      )}

      <aside className={`sidebar ${aberto ? 'sidebar-aberta' : ''}`}>
        <div className="sidebar-header">
          <div>
            <h2>Gestão RH</h2>
            <span>
              {administrador ? 'Área administrativa' : 'Área do colaborador'}
            </span>
          </div>

          <button
            className="sidebar-fechar"
            onClick={fechar}
            aria-label="Fechar menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {linksVisiveis.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                isActive ? 'sidebar-link ativo' : 'sidebar-link'
              }
              onClick={fechar}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-perfil">
            <span>Perfil conectado</span>
            <strong>{perfil?.nome || 'Usuário'}</strong>
            <small>{perfil?.perfil || 'usuario'}</small>
          </div>

          <button className="sidebar-sair" onClick={sair}>
            <LogOut size={18} />
            <span>Sair da conta</span>
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
