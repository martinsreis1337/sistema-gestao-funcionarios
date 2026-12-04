
import { useEffect, useState } from 'react'
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  X,
  UserRound,
} from 'lucide-react'
import { supabase } from '../services/supabase'
import { useAuth } from '../contexts/AuthContext'
import './Funcionarios.css'

function Funcionarios() {
  const { perfil } = useAuth()

  const [funcionarios, setFuncionarios] = useState([])
  const [departamentos, setDepartamentos] = useState([])
  const [cargos, setCargos] = useState([])
  const [usuarios, setUsuarios] = useState([])

  const [nome, setNome] = useState('')
  const [departamentoId, setDepartamentoId] = useState('')
  const [cargoId, setCargoId] = useState('')
  const [dataAdmissao, setDataAdmissao] = useState('')
  const [status, setStatus] = useState('ativo')
  const [usuarioVinculado, setUsuarioVinculado] = useState('')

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

    const consultas = [
      supabase
        .from('funcionarios')
        .select(`
          *,
          departamentos(nome),
          cargos(nome)
        `)
        .order('nome'),

      supabase
        .from('departamentos')
        .select('id_departamento, nome')
        .eq('ativo', true)
        .order('nome'),

      supabase
        .from('cargos')
        .select('id_cargo, nome')
        .eq('ativo', true)
        .order('nome'),

      supabase
        .from('perfis')
        .select('user_id, nome, email')
        .order('nome'),
    ]

    const [resultadoFuncionarios, resultadoDepartamentos, resultadoCargos, resultadoUsuarios] =
      await Promise.all(consultas)

    if (resultadoFuncionarios.error) {
      setMensagem(`Erro ao carregar funcionários: ${resultadoFuncionarios.error.message}`)
    } else {
      setFuncionarios(resultadoFuncionarios.data)
      setMensagem('')
    }

    if (resultadoDepartamentos.error) {
      setMensagem(`Erro ao carregar departamentos: ${resultadoDepartamentos.error.message}`)
    } else {
      setDepartamentos(resultadoDepartamentos.data)
    }

    if (resultadoCargos.error) {
      setMensagem(`Erro ao carregar cargos: ${resultadoCargos.error.message}`)
    } else {
      setCargos(resultadoCargos.data)
    }

    if (administrador && resultadoUsuarios.error) {
      setMensagem(`Erro ao carregar usuários: ${resultadoUsuarios.error.message}`)
    } else if (administrador) {
      setUsuarios(resultadoUsuarios.data)
    }

    setCarregando(false)
  }

  function limparFormulario() {
    setNome('')
    setDepartamentoId('')
    setCargoId('')
    setDataAdmissao('')
    setStatus('ativo')
    setUsuarioVinculado('')
    setEditando(null)
  }

  async function salvarFuncionario(event) {
    event.preventDefault()
    setSalvando(true)
    setMensagem('')

    const funcionario = {
      nome: nome.trim(),
      id_departamento: Number(departamentoId),
      id_cargo: Number(cargoId),
      data_admissao: dataAdmissao,
      status,
      user_id: usuarioVinculado || null,
    }

    const { error } = editando
      ? await supabase
          .from('funcionarios')
          .update(funcionario)
          .eq('id_funcionario', editando)
      : await supabase
          .from('funcionarios')
          .insert([funcionario])

    if (error) {
      setMensagem(`Erro ao salvar funcionário: ${error.message}`)
    } else {
      setMensagem(
        editando
          ? 'Funcionário atualizado com sucesso!'
          : 'Funcionário cadastrado com sucesso!'
      )

      limparFormulario()
      await carregarDados()
    }

    setSalvando(false)
  }

  function prepararEdicao(funcionario) {
    setEditando(funcionario.id_funcionario)
    setNome(funcionario.nome)
    setDepartamentoId(String(funcionario.id_departamento))
    setCargoId(String(funcionario.id_cargo))
    setDataAdmissao(funcionario.data_admissao)
    setStatus(funcionario.status)
    setUsuarioVinculado(funcionario.user_id || '')
    setMensagem('')
  }

  async function excluirFuncionario(id) {
    const confirmar = window.confirm(
      'Tem certeza que deseja excluir este funcionário? As férias vinculadas a ele também serão excluídas.'
    )

    if (!confirmar) return

    const { error } = await supabase
      .from('funcionarios')
      .delete()
      .eq('id_funcionario', id)

    if (error) {
      setMensagem(`Erro ao excluir funcionário: ${error.message}`)
    } else {
      setMensagem('Funcionário excluído com sucesso!')
      await carregarDados()
    }
  }

  function formatarData(data) {
    if (!data) return 'Não informada'

    return new Date(`${data}T00:00:00`).toLocaleDateString('pt-BR')
  }

  function nomeUsuario(userId) {
    const usuario = usuarios.find((item) => item.user_id === userId)

    return usuario
      ? usuario.email || usuario.nome
      : 'Conta não encontrada'
  }

  function usuarioJaVinculado(userId, funcionarioAtual) {
    if (!userId) return false

    return funcionarios.some(
      (funcionario) =>
        funcionario.user_id === userId &&
        funcionario.id_funcionario !== funcionarioAtual
    )
  }

  return (
    <section className="pagina-funcionarios">
      <div className="funcionarios-cabecalho">
        <div>
          <h2>Funcionários</h2>
          <p>Consulte e gerencie os funcionários da empresa.</p>
        </div>

        <div className="funcionarios-total">
          <Users size={20} />
          <span>{funcionarios.length} funcionários</span>
        </div>
      </div>

      {mensagem && (
        <div className="funcionarios-mensagem" role="status">
          {mensagem}
        </div>
      )}

      {administrador && (
        <div className="funcionarios-painel">
          <div className="funcionarios-painel-titulo">
            <div>
              <h3>{editando ? 'Editar funcionário' : 'Novo funcionário'}</h3>
              <p>Preencha as informações do funcionário.</p>
            </div>

            {editando && (
              <button
                type="button"
                className="funcionarios-cancelar-icone"
                onClick={limparFormulario}
                aria-label="Cancelar edição"
              >
                <X size={20} />
              </button>
            )}
          </div>

          <form onSubmit={salvarFuncionario}>
            <div className="funcionarios-form-grid">
              <div className="funcionarios-campo">
                <label htmlFor="nome-funcionario">Nome completo</label>
                <input
                  id="nome-funcionario"
                  type="text"
                  value={nome}
                  onChange={(event) => setNome(event.target.value)}
                  placeholder="Digite o nome completo"
                  required
                />
              </div>

              <div className="funcionarios-campo">
                <label htmlFor="departamento-funcionario">Departamento</label>
                <select
                  id="departamento-funcionario"
                  value={departamentoId}
                  onChange={(event) => setDepartamentoId(event.target.value)}
                  required
                >
                  <option value="">Selecione um departamento</option>
                  {departamentos.map((departamento) => (
                    <option
                      key={departamento.id_departamento}
                      value={departamento.id_departamento}
                    >
                      {departamento.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="funcionarios-campo">
                <label htmlFor="cargo-funcionario">Cargo</label>
                <select
                  id="cargo-funcionario"
                  value={cargoId}
                  onChange={(event) => setCargoId(event.target.value)}
                  required
                >
                  <option value="">Selecione um cargo</option>
                  {cargos.map((cargo) => (
                    <option key={cargo.id_cargo} value={cargo.id_cargo}>
                      {cargo.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="funcionarios-campo">
                <label htmlFor="data-admissao">Data de admissão</label>
                <input
                  id="data-admissao"
                  type="date"
                  value={dataAdmissao}
                  onChange={(event) => setDataAdmissao(event.target.value)}
                  required
                />
              </div>

              <div className="funcionarios-campo">
                <label htmlFor="status-funcionario">Status</label>
                <select
                  id="status-funcionario"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  <option value="ativo">Ativo</option>
                  <option value="inativo">Inativo</option>
                  <option value="afastado">Afastado</option>
                </select>
              </div>

              <div className="funcionarios-campo">
                <label htmlFor="usuario-vinculado">Conta de usuário</label>
                <select
                  id="usuario-vinculado"
                  value={usuarioVinculado}
                  onChange={(event) => setUsuarioVinculado(event.target.value)}
                >
                  <option value="">Sem vínculo com conta</option>
                  {usuarios.map((usuario) => {
                    const jaVinculado = usuarioJaVinculado(
                      usuario.user_id,
                      editando
                    )

                    return (
                      <option
                        key={usuario.user_id}
                        value={usuario.user_id}
                        disabled={jaVinculado}
                      >
                        {usuario.email || usuario.nome}
                        {jaVinculado ? ' (já vinculado)' : ''}
                      </option>
                    )
                  })}
                </select>
              </div>
            </div>

            <div className="funcionarios-form-acoes">
              <button
                type="submit"
                className="funcionarios-botao-principal"
                disabled={salvando}
              >
                <Plus size={18} />
                {salvando
                  ? 'Salvando...'
                  : editando
                    ? 'Salvar alterações'
                    : 'Cadastrar funcionário'}
              </button>

              {editando && (
                <button
                  type="button"
                  className="funcionarios-botao-secundario"
                  onClick={limparFormulario}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="funcionarios-lista-painel">
        <div className="funcionarios-lista-titulo">
          <div>
            <h3>Funcionários cadastrados</h3>
            <p>Lista de funcionários registrados no sistema.</p>
          </div>
        </div>

        {carregando ? (
          <p className="funcionarios-vazio">Carregando funcionários...</p>
        ) : funcionarios.length === 0 ? (
          <div className="funcionarios-vazio">
            <Users size={32} />
            <strong>Nenhum funcionário cadastrado</strong>
            <span>Os funcionários adicionados aparecerão aqui.</span>
          </div>
        ) : (
          <div className="funcionarios-tabela-container">
            <table className="funcionarios-tabela">
              <thead>
                <tr>
                  <th>Funcionário</th>
                  <th>Departamento</th>
                  <th>Cargo</th>
                  <th>Admissão</th>
                  <th>Status</th>
                  {administrador && <th>Ações</th>}
                </tr>
              </thead>

              <tbody>
                {funcionarios.map((funcionario) => (
                  <tr key={funcionario.id_funcionario}>
                    <td>
                      <div className="funcionarios-nome">
                        <div className="funcionarios-icone">
                          <UserRound size={18} />
                        </div>
                        <div>
                          <strong>{funcionario.nome}</strong>
                          {administrador && funcionario.user_id && (
                            <span className="funcionarios-email">
                              {nomeUsuario(funcionario.user_id)}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td>
                      {funcionario.departamentos?.nome || 'Não informado'}
                    </td>

                    <td>{funcionario.cargos?.nome || 'Não informado'}</td>

                    <td>{formatarData(funcionario.data_admissao)}</td>

                    <td>
                      <span
                        className={`funcionarios-status ${funcionario.status}`}
                      >
                        {funcionario.status === 'ativo'
                          ? 'Ativo'
                          : funcionario.status === 'inativo'
                            ? 'Inativo'
                            : 'Afastado'}
                      </span>
                    </td>

                    {administrador && (
                      <td>
                        <div className="funcionarios-acoes">
                          <button
                            type="button"
                            onClick={() => prepararEdicao(funcionario)}
                            title="Editar"
                            aria-label="Editar funcionário"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              excluirFuncionario(funcionario.id_funcionario)
                            }
                            title="Excluir"
                            aria-label="Excluir funcionário"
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

export default Funcionarios
