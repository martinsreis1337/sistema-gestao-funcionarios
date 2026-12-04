
import { useEffect, useState } from 'react'
import { Building2, Plus, Pencil, Trash2, X } from 'lucide-react'
import { supabase } from '../services/supabase'
import { useAuth } from '../contexts/AuthContext'
import './Departamentos.css'

function Departamentos() {
  const { perfil } = useAuth()

  const [departamentos, setDepartamentos] = useState([])
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [ativo, setAtivo] = useState(true)
  const [editando, setEditando] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState('')

  const administrador = perfil?.perfil === 'admin'

  useEffect(() => {
    buscarDepartamentos()
  }, [])

  async function buscarDepartamentos() {
    setCarregando(true)

    const { data, error } = await supabase
      .from('departamentos')
      .select('*')
      .order('nome')

    if (error) {
      setMensagem(`Erro ao carregar: ${error.message}`)
    } else {
      setDepartamentos(data)
      setMensagem('')
    }

    setCarregando(false)
  }

  function limparFormulario() {
    setNome('')
    setDescricao('')
    setAtivo(true)
    setEditando(null)
  }

  async function salvarDepartamento(event) {
    event.preventDefault()
    setSalvando(true)
    setMensagem('')

    const departamento = {
      nome: nome.trim(),
      descricao: descricao.trim(),
      ativo,
    }

    const { error } = editando
      ? await supabase
          .from('departamentos')
          .update(departamento)
          .eq('id_departamento', editando)
      : await supabase
          .from('departamentos')
          .insert([departamento])

    if (error) {
      setMensagem(`Erro ao salvar: ${error.message}`)
    } else {
      setMensagem(
        editando
          ? 'Departamento atualizado com sucesso!'
          : 'Departamento cadastrado com sucesso!'
      )

      limparFormulario()
      await buscarDepartamentos()
    }

    setSalvando(false)
  }

  function prepararEdicao(departamento) {
    setEditando(departamento.id_departamento)
    setNome(departamento.nome)
    setDescricao(departamento.descricao || '')
    setAtivo(departamento.ativo)
    setMensagem('')
  }

  async function excluirDepartamento(id) {
    const confirmar = window.confirm(
      'Tem certeza que deseja excluir este departamento?'
    )

    if (!confirmar) return

    const { error } = await supabase
      .from('departamentos')
      .delete()
      .eq('id_departamento', id)

    if (error) {
      setMensagem(`Erro ao excluir: ${error.message}`)
    } else {
      setMensagem('Departamento excluído com sucesso!')
      await buscarDepartamentos()
    }
  }

  return (
    <section className="pagina-departamentos">
      <div className="departamentos-cabecalho">
        <div>
          <h2>Departamentos</h2>
          <p>Consulte e gerencie os departamentos da empresa.</p>
        </div>

        <div className="departamentos-total">
          <Building2 size={20} />
          <span>{departamentos.length} departamentos</span>
        </div>
      </div>

      {mensagem && (
        <div className="departamentos-mensagem" role="status">
          {mensagem}
        </div>
      )}

      {administrador && (
        <div className="departamentos-painel">
          <div className="departamentos-painel-titulo">
            <div>
              <h3>{editando ? 'Editar departamento' : 'Novo departamento'}</h3>
              <p>Preencha as informações do departamento.</p>
            </div>

            {editando && (
              <button
                type="button"
                className="departamentos-cancelar-icone"
                onClick={limparFormulario}
                aria-label="Cancelar edição"
              >
                <X size={20} />
              </button>
            )}
          </div>

          <form onSubmit={salvarDepartamento}>
            <div className="departamentos-form-grid">
              <div className="departamentos-campo">
                <label htmlFor="nome">Nome do departamento</label>
                <input
                  id="nome"
                  type="text"
                  value={nome}
                  onChange={(event) => setNome(event.target.value)}
                  placeholder="Ex.: Recursos Humanos"
                  required
                />
              </div>

              <div className="departamentos-campo">
                <label htmlFor="descricao">Descrição</label>
                <input
                  id="descricao"
                  type="text"
                  value={descricao}
                  onChange={(event) => setDescricao(event.target.value)}
                  placeholder="Descreva as atividades do setor"
                />
              </div>
            </div>

            <label className="departamentos-checkbox">
              <input
                type="checkbox"
                checked={ativo}
                onChange={(event) => setAtivo(event.target.checked)}
              />
              <span>Departamento ativo</span>
            </label>

            <div className="departamentos-form-acoes">
              <button
                type="submit"
                className="departamentos-botao-principal"
                disabled={salvando}
              >
                <Plus size={18} />
                {salvando
                  ? 'Salvando...'
                  : editando
                    ? 'Salvar alterações'
                    : 'Cadastrar departamento'}
              </button>

              {editando && (
                <button
                  type="button"
                  className="departamentos-botao-secundario"
                  onClick={limparFormulario}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="departamentos-lista-painel">
        <div className="departamentos-lista-titulo">
          <div>
            <h3>Departamentos cadastrados</h3>
            <p>Lista de todos os departamentos registrados.</p>
          </div>
        </div>

        {carregando ? (
          <p className="departamentos-vazio">Carregando departamentos...</p>
        ) : departamentos.length === 0 ? (
          <div className="departamentos-vazio">
            <Building2 size={32} />
            <strong>Nenhum departamento cadastrado</strong>
            <span>Os departamentos adicionados aparecerão aqui.</span>
          </div>
        ) : (
          <div className="departamentos-tabela-container">
            <table className="departamentos-tabela">
              <thead>
                <tr>
                  <th>Departamento</th>
                  <th>Descrição</th>
                  <th>Status</th>
                  {administrador && <th>Ações</th>}
                </tr>
              </thead>

              <tbody>
                {departamentos.map((departamento) => (
                  <tr key={departamento.id_departamento}>
                    <td>
                      <div className="departamentos-nome">
                        <div className="departamentos-icone">
                          <Building2 size={18} />
                        </div>
                        <strong>{departamento.nome}</strong>
                      </div>
                    </td>

                    <td>{departamento.descricao || 'Sem descrição'}</td>

                    <td>
                      <span
                        className={`departamentos-status ${
                          departamento.ativo ? 'ativo' : 'inativo'
                        }`}
                      >
                        {departamento.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>

                    {administrador && (
                      <td>
                        <div className="departamentos-acoes">
                          <button
                            type="button"
                            onClick={() => prepararEdicao(departamento)}
                            title="Editar"
                            aria-label="Editar departamento"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              excluirDepartamento(departamento.id_departamento)
                            }
                            title="Excluir"
                            aria-label="Excluir departamento"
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

export default Departamentos
