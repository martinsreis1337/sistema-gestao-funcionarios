
import { useEffect, useState } from 'react'
import {
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  X,
  CalendarClock,
} from 'lucide-react'
import { supabase } from '../services/supabase'
import { useAuth } from '../contexts/AuthContext'
import './Ferias.css'

function Ferias() {
  const { perfil } = useAuth()

  const [ferias, setFerias] = useState([])
  const [funcionarios, setFuncionarios] = useState([])

  const [funcionarioId, setFuncionarioId] = useState('')
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [status, setStatus] = useState('pendente')

  const [editando, setEditando] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState('')

  const administrador = perfil?.perfil === 'admin'

  useEffect(() => {
    carregarDados()
  }, [])

  async function carregarDados() {
    setCarregando(true)

    const consultaFerias = supabase
      .from('ferias')
      .select(`
        *,
        funcionarios(nome)
      `)
      .order('data_inicio', { ascending: false })

    const [resultadoFerias, resultadoFuncionarios] = await Promise.all([
      consultaFerias,
      administrador
        ? supabase
            .from('funcionarios')
            .select('id_funcionario, nome')
            .order('nome')
        : Promise.resolve({ data: [], error: null }),
    ])

    if (resultadoFerias.error) {
      setMensagem(`Erro ao carregar férias: ${resultadoFerias.error.message}`)
    } else {
      setFerias(resultadoFerias.data)
      setMensagem('')
    }

    if (resultadoFuncionarios.error) {
      setMensagem(
        `Erro ao carregar funcionários: ${resultadoFuncionarios.error.message}`
      )
    } else if (administrador) {
      setFuncionarios(resultadoFuncionarios.data)
    }

    setCarregando(false)
  }

  function limparFormulario() {
    setFuncionarioId('')
    setDataInicio('')
    setDataFim('')
    setStatus('pendente')
    setEditando(null)
  }

  async function salvarFerias(event) {
    event.preventDefault()

    if (dataFim < dataInicio) {
      setMensagem('A data final não pode ser anterior à data inicial.')
      return
    }

    setSalvando(true)
    setMensagem('')

    const registro = {
      id_funcionario: Number(funcionarioId),
      data_inicio: dataInicio,
      data_fim: dataFim,
      status,
    }

    const { error } = editando
      ? await supabase
          .from('ferias')
          .update(registro)
          .eq('id_feria', editando)
      : await supabase
          .from('ferias')
          .insert([registro])

    if (error) {
      setMensagem(`Erro ao salvar férias: ${error.message}`)
    } else {
      setMensagem(
        editando
          ? 'Registro de férias atualizado com sucesso!'
          : 'Férias cadastradas com sucesso!'
      )

      limparFormulario()
      await carregarDados()
    }

    setSalvando(false)
  }

  function prepararEdicao(feria) {
    setEditando(feria.id_feria)
    setFuncionarioId(String(feria.id_funcionario))
    setDataInicio(feria.data_inicio)
    setDataFim(feria.data_fim)
    setStatus(feria.status)
    setMensagem('')
  }

  async function excluirFerias(id) {
    const confirmar = window.confirm(
      'Tem certeza que deseja excluir este registro de férias?'
    )

    if (!confirmar) return

    const { error } = await supabase
      .from('ferias')
      .delete()
      .eq('id_feria', id)

    if (error) {
      setMensagem(`Erro ao excluir férias: ${error.message}`)
    } else {
      setMensagem('Registro de férias excluído com sucesso!')
      await carregarDados()
    }
  }

  function formatarData(data) {
    if (!data) return 'Não informada'

    return new Date(`${data}T00:00:00`).toLocaleDateString('pt-BR')
  }

  function nomeStatus(valor) {
    const nomes = {
      pendente: 'Pendente',
      aprovada: 'Aprovada',
      recusada: 'Recusada',
      concluida: 'Concluída',
    }

    return nomes[valor] || valor
  }

  return (
    <section className="pagina-ferias">
      <div className="ferias-cabecalho">
        <div>
          <h2>Férias</h2>
          <p>
            {administrador
              ? 'Consulte e gerencie os períodos de férias dos funcionários.'
              : 'Consulte seus períodos de férias.'}
          </p>
        </div>

        <div className="ferias-total">
          <CalendarDays size={20} />
          <span>{ferias.length} registros</span>
        </div>
      </div>

      {mensagem && (
        <div className="ferias-mensagem" role="status">
          {mensagem}
        </div>
      )}

      {administrador && (
        <div className="ferias-painel">
          <div className="ferias-painel-titulo">
            <div>
              <h3>{editando ? 'Editar férias' : 'Novo registro de férias'}</h3>
              <p>Informe o funcionário e o período de férias.</p>
            </div>

            {editando && (
              <button
                type="button"
                className="ferias-cancelar-icone"
                onClick={limparFormulario}
                aria-label="Cancelar edição"
              >
                <X size={20} />
              </button>
            )}
          </div>

          <form onSubmit={salvarFerias}>
            <div className="ferias-form-grid">
              <div className="ferias-campo">
                <label htmlFor="funcionario-ferias">Funcionário</label>
                <select
                  id="funcionario-ferias"
                  value={funcionarioId}
                  onChange={(event) => setFuncionarioId(event.target.value)}
                  required
                >
                  <option value="">Selecione um funcionário</option>
                  {funcionarios.map((funcionario) => (
                    <option
                      key={funcionario.id_funcionario}
                      value={funcionario.id_funcionario}
                    >
                      {funcionario.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ferias-campo">
                <label htmlFor="status-ferias">Status</label>
                <select
                  id="status-ferias"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  <option value="pendente">Pendente</option>
                  <option value="aprovada">Aprovada</option>
                  <option value="recusada">Recusada</option>
                  <option value="concluida">Concluída</option>
                </select>
              </div>

              <div className="ferias-campo">
                <label htmlFor="data-inicio">Data de início</label>
                <input
                  id="data-inicio"
                  type="date"
                  value={dataInicio}
                  onChange={(event) => setDataInicio(event.target.value)}
                  required
                />
              </div>

              <div className="ferias-campo">
                <label htmlFor="data-fim">Data de término</label>
                <input
                  id="data-fim"
                  type="date"
                  value={dataFim}
                  min={dataInicio || undefined}
                  onChange={(event) => setDataFim(event.target.value)}
                  required
                />
              </div>
            </div>

            <div className="ferias-form-acoes">
              <button
                type="submit"
                className="ferias-botao-principal"
                disabled={salvando}
              >
                <Plus size={18} />
                {salvando
                  ? 'Salvando...'
                  : editando
                    ? 'Salvar alterações'
                    : 'Cadastrar férias'}
              </button>

              {editando && (
                <button
                  type="button"
                  className="ferias-botao-secundario"
                  onClick={limparFormulario}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="ferias-lista-painel">
        <div className="ferias-lista-titulo">
          <div>
            <h3>
              {administrador ? 'Registros de férias' : 'Minhas férias'}
            </h3>
            <p>
              {administrador
                ? 'Lista dos períodos de férias cadastrados no sistema.'
                : 'Confira os períodos de férias vinculados ao seu cadastro.'}
            </p>
          </div>
        </div>

        {carregando ? (
          <p className="ferias-vazio">Carregando registros...</p>
        ) : ferias.length === 0 ? (
          <div className="ferias-vazio">
            <CalendarClock size={32} />
            <strong>Nenhum registro de férias encontrado</strong>
            <span>
              {administrador
                ? 'Os registros cadastrados aparecerão aqui.'
                : 'Quando houver períodos de férias vinculados ao seu cadastro, eles aparecerão aqui.'}
            </span>
          </div>
        ) : (
          <div className="ferias-tabela-container">
            <table className="ferias-tabela">
              <thead>
                <tr>
                  <th>Funcionário</th>
                  <th>Data de início</th>
                  <th>Data de término</th>
                  <th>Status</th>
                  {administrador && <th>Ações</th>}
                </tr>
              </thead>

              <tbody>
                {ferias.map((feria) => (
                  <tr key={feria.id_feria}>
                    <td>
                      <div className="ferias-funcionario">
                        <div className="ferias-icone">
                          <CalendarDays size={18} />
                        </div>
                        <strong>
                          {feria.funcionarios?.nome || 'Funcionário não encontrado'}
                        </strong>
                      </div>
                    </td>

                    <td>{formatarData(feria.data_inicio)}</td>

                    <td>{formatarData(feria.data_fim)}</td>

                    <td>
                      <span className={`ferias-status ${feria.status}`}>
                        {nomeStatus(feria.status)}
                      </span>
                    </td>

                    {administrador && (
                      <td>
                        <div className="ferias-acoes">
                          <button
                            type="button"
                            onClick={() => prepararEdicao(feria)}
                            title="Editar"
                            aria-label="Editar férias"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => excluirFerias(feria.id_feria)}
                            title="Excluir"
                            aria-label="Excluir férias"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

export default Ferias
