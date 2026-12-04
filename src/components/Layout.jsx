
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu } from 'lucide-react'
import Sidebar from './Sidebar'
import './Layout.css'

function Layout() {
  const [menuAberto, setMenuAberto] = useState(false)

  return (
    <div className="app-layout">
      <Sidebar
        aberto={menuAberto}
        fechar={() => setMenuAberto(false)}
      />

      <div className="conteudo-principal">
        <header className="topbar">
          <button
            className="menu-mobile"
            onClick={() => setMenuAberto(true)}
            aria-label="Abrir menu"
          >
            <Menu size={24} />
          </button>

          <h1>Sistema de Gestão de Funcionários</h1>
        </header>

        <main className="pagina-conteudo">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
