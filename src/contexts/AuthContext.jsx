
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [loading, setLoading] = useState(true)

  async function buscarPerfil(userId) {
    const { data, error } = await supabase
      .from('perfis')
      .select('nome, perfil')
      .eq('user_id', userId)
      .single()

    if (error) {
      console.error('Erro ao buscar perfil:', error.message)
      setPerfil(null)
    } else {
      setPerfil(data)
    }

    setLoading(false)
  }

  useEffect(() => {
    let ativo = true

    async function carregarSessao() {
      const { data, error } = await supabase.auth.getSession()

      if (!ativo) return

      if (error) {
        console.error('Erro ao recuperar sessão:', error.message)
        setLoading(false)
        return
      }

      const sessaoAtual = data.session
      setSession(sessaoAtual)

      if (sessaoAtual?.user) {
        await buscarPerfil(sessaoAtual.user.id)
      } else {
        setLoading(false)
      }
    }

    carregarSessao()

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, novaSessao) => {
        if (!ativo) return

        setSession(novaSessao)

        if (novaSessao?.user) {
          Promise.resolve().then(() => {
            if (ativo) buscarPerfil(novaSessao.user.id)
          })
        } else {
          setPerfil(null)
          setLoading(false)
        }
      })

    return () => {
      ativo = false
      subscription.unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        session,
        usuario: session?.user ?? null,
        perfil,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
