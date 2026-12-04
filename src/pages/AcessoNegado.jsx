
import { useNavigate } from 'react-router-dom'
import { ShieldX, ArrowLeft } from 'lucide-react'
import './AcessoNegado.css'

function AcessoNegado() {
  const navigate = useNavigate()

  return (
    <main className="acesso-negado-container">
      <div className="acesso-negado-card">
        <div className="acesso-negado-icone">
          <ShieldX size={42} />
        </div>

        <h1>Acesso negado</h1>

        <p>
          Você não possui permissão para acessar esta página.
          Entre em contato com um administrador caso acredite
          que isso seja um engano.
        </p>

        <button
          className="acesso-negado-botao"
          onClick={() => navigate('/')}
        >
          <ArrowLeft size={18} />
          Voltar ao Dashboard
        </button>
      </div>
    </main>
  )
}

export default AcessoNegado
