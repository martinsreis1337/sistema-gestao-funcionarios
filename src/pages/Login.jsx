
import { useState } from 'react'
import { supabase } from '../services/supabase'
import './Login.css'

function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function entrar(event) {
    event.preventDefault()
    setCarregando(true)
    setMensagem('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    })

    if (error) {
      console.error('Erro de login:', error)
      setMensagem('E-mail ou senha incorretos. Verifique seus dados.')
    } else {
      setMensagem('Login realizado com sucesso!')
    }

    setCarregando(false)
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand">
          <div className="login-logo">GF</div>
          <span>GESTÃO DE PESSOAS</span>
        </div>

        <div className="login-heading">
          <h1>Bem-vindo!</h1>
          <p>Entre com suas credenciais para acessar o sistema.</p>
        </div>

        <form className="login-form" onSubmit={entrar}>
          <div className="login-field">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar no sistema'}
          </button>
        </form>

        {mensagem && (
          <p
            className={`login-message ${
              mensagem.includes('sucesso') ? 'success' : 'error'
            }`}
            role="status"
          >
            {mensagem}
          </p>
        )}

        <div className="login-footer">
          <span>Sistema de Gerenciamento de Funcionários</span>
          <span>© 2026 - Todos os direitos reservados</span>
        </div>
      </section>

      <aside className="login-decoration">
        <div className="decoration-content">
          <div className="decoration-tag">GESTÃO INTELIGENTE</div>

          <h2>
            Pessoas organizadas.
            <br />
            Resultados melhores.
          </h2>

          <p>
            Gerencie funcionários, departamentos, cargos e férias em um só
            lugar.
          </p>

          <div className="decoration-line" />

          <span>Organização e eficiência para sua empresa.</span>
        </div>

        <div className="decoration-circle circle-one" />
        <div className="decoration-circle circle-two" />
      </aside>
    </main>
  )
}

export default Login
