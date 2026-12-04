
import { useQuery } from '@tanstack/react-query'
import {
  Users,
  Building2,
  BriefcaseBusiness,
  CalendarClock,
  UserRound,
  Clock3,
} from 'lucide-react'

import { supabase } from '../services/supabase'
import { useAuth } from '../contexts/AuthContext'
import './Dashboard.css'

async function buscarIndicadores(usuario, administrador) {
  if (administrador) {
    const [funcionarios, departamentos, cargos, ferias] =
      await Promise.all([
        supabase
          .from('funcionarios')
          .select('*', { count: 'exact', head: true }),

        supabase
          .from('departamentos')
          .select('*', { count: 'exact', head: true }),

        supabase
          .from('cargos')
          .select('*', { count: 'exact', head: true }),

        supabase
          .from('ferias')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pendente'),
      ])

    const erro = [funcionarios, departamentos, cargos, ferias]
      .find((resultado) => resultado.error)

    if (erro) {
      throw new Error(erro.error.message)
    }

    return [
      {
        titulo: 'Funcionários',
        valor: funcionarios.count ?? 0,
        descricao: 'Total cadastrado',
        Icone: Users,
      },
      {
        titulo: 'Departamentos',
        valor: departamentos.count ?? 0,
        descricao: 'Áreas cadastradas',
        Icone: Building2,
      },
      {
        titulo: 'Cargos',
        valor: cargos.count ?? 0,
        descricao: 'Cargos cadastrados',
        Icone: BriefcaseBusiness,
      },
      {
        titulo: 'Férias pendentes',
        valor: ferias.count ?? 0,
        descricao: 'Aguardando análise',
        Icone: CalendarClock,
      },
    ]
  }

  const { data: funcionario, error } = await supabase
    .from('funcionarios')
    .select('id_funcionario, nome, status, departamentos(nome), cargos(nome)')
    .eq('user_id', usuario.id)
    .maybeSingle()

  if (error) {
    throw new Error(error.message)
  }

  if (!funcionario) {
    return null
  }

  const { count, error: erroFerias } = await supabase
    .from('ferias')
    .select('*', { count: 'exact', head: true })
    .eq('id_funcionario', funcionario.id_funcionario)

  if (erroFerias) {
    throw new Error(erroFerias.message)
  }

  return [
    {
      titulo: 'Meu departamento',
      valor: funcionario.departamentos?.nome || 'Não informado',
      descricao: 'Departamento atual',
      Icone: Building2,
    },
    {
      titulo: 'Meu cargo',
      valor: funcionario.cargos?.nome || 'Não informado',
      descricao: 'Cargo atual',
      Icone: BriefcaseBusiness,
    },
    {
      titulo: 'Minhas férias',
      valor: count ?? 0,
      descricao: 'Registros cadastrados',
      Icone: CalendarClock,
    },
    {
      titulo: 'Meu status',
      valor: funcionario.status,
      descricao: 'Situação profissional',
      Icone: UserRound,
    },
  ]
}

function Dashboard() {
  const { usuario, perfil } = useAuth()

  const administrador = perfil?.perfil === 'admin'

  const {
    data: indicadores,
    isLoading: carregando,
    error,
  } = useQuery({
    queryKey: ['indicadores-dashboard', usuario?.id, administrador],
    queryFn: () => buscarIndicadores(usuario, administrador),
    enabled: Boolean(usuario && perfil),
  })

  const dataAtual = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })

  return (
    <section className="dashboard">
      <div className="dashboard-boas-vindas">
        <div>
          <span className="dashboard-etiqueta">
            {administrador ? 'PAINEL ADMINISTRATIVO' : 'ÁREA DO FUNCIONÁRIO'}
          </span>

          <h2>Olá, {perfil?.nome || usuario?.email}!</h2>

          <p>
            {administrador
              ? 'Acompanhe as informações e gerencie os dados da empresa.'
              : 'Consulte suas informações profissionais e seus registros.'}
          </p>
        </div>

        <div className="dashboard-data">
          <span>Hoje</span>
          <strong>{dataAtual}</strong>
        </div>
      </div>

      <div className="dashboard-titulo">
        <h3>{administrador ? 'Visão geral' : 'Minhas informações'}</h3>
        <p>
          {administrador
            ? 'Resumo atualizado dos dados do sistema.'
            : 'Resumo dos seus dados cadastrados.'}
        </p>
      </div>

      {carregando ? (
        <p className="dashboard-mensagem">Carregando informações...</p>
      ) : error ? (
        <p className="dashboard-mensagem">
          Erro ao carregar informações: {error.message}
        </p>
      ) : indicadores === null ? (
        <p className="dashboard-mensagem">
          Sua conta ainda não está vinculada a um funcionário.
        </p>
      ) : (
        <div className="dashboard-indicadores">
          {indicadores?.map(({ titulo, valor, descricao, Icone }) => (
            <article className="dashboard-card" key={titulo}>
              <div className="dashboard-card-topo">
                <span>{titulo}</span>
                <div className="dashboard-icone">
                  <Icone size={21} />
                </div>
              </div>

              <strong className="dashboard-valor">{valor}</strong>
              <small>{descricao}</small>
            </article>
          ))}
        </div>
      )}

      <div className="dashboard-informacao">
        <div className="dashboard-informacao-icone">
          <Clock3 size={21} />
        </div>

        <div>
          <strong>Sistema de Gestão de Funcionários</strong>
          <p>
            Você está conectado como {administrador ? 'administrador' : 'usuário comum'}.
            Suas permissões são aplicadas de acordo com seu perfil.
          </p>
        </div>
      </div>
    </section>
  )
}

export default Dashboard
