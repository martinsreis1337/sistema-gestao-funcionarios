
import { useEffect, useState } from 'react'
import { BriefcaseBusiness, Plus, Pencil, Trash2, X } from 'lucide-react'
import { supabase } from '../services/supabase'
import { useAuth } from '../contexts/AuthContext'
import './Cargos.css'

function Cargos() {
  const { perfil } = useAuth()

  const [cargos, setCargos] = useState([])
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [salarioBase, setSalarioBase] = useState('')
  const [ativo, setAtivo] = useState(true)
  const [editando, setEditando] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState('')

  const administrador = perfil?.perfil === 'admin'

  useEffect(() => {
    buscarCargos()
  }, [])

  async function buscarCargos() {
    setCarregando(true)

    const { data, error } = await supabase
      .from('cargos')
      .select('*')
      .order('nome')

    if (error) {
      setMensagem(`Erro ao carregar: ${error.message}`)
    } else {
      setCargos(data)
      setMensagem('')
    }

    setCarregando(false)
  }

  function limparFormulario() {
    setNome('')
    setDescricao('')
    setSalarioBase('')
    setAtivo(true)
    setEditando(null)
  }

  async function salvarCargo(event) {
    event.preventDefault()
    setSalvando(true)
    setMensagem('')

    const cargo = {
      nome: nome.trim(),
      descricao: descricao.trim(),
      salario_base: Number(salarioBase),
      ativo,
    }

    const { error } = editando
      ? await supabase
          .from('cargos')
          .update(cargo)
          .eq('id_cargo', editando)
      : await supabase
          .from('cargos')
          .insert([cargo])

    if (error) {
      setMensagem(`Erro ao salvar: ${error.message}`)
    } else {
      setMensagem(
        editando
          ? 'Cargo atualizado com sucesso!'
          : 'Cargo cadastrado com sucesso!'
      )

      limparFormulario()
      await buscarCargos()
    }

    setSalvando(false)
  }

  function prepararEdicao(cargo) {
    setEditando(cargo.id_cargo)
    setNome(cargo.nome)
    setDescricao(cargo.descricao || '')
    setSalarioBase(String(cargo.salario_base))
    setAtivo(cargo.ativo)
    setMensagem('')
  }

  async function excluirCargo(id) {
    const confirmar = window.confirm(
      'Tem certeza que deseja excluir este cargo?'
    )

    if (!confirmar) return

    const { error } = await supabase
      .from('cargos')
      .delete()
      .eq('id_cargo', id)

    if (error) {
      setMensagem(`Erro ao excluir: ${error.message}`)
    } else {
      setMensagem('Cargo excluído com sucesso!')
      await buscarCargos()
    }
  }

  function formatarSalario(valor) {
    return Number(valor).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })
  }

  return (
    <section className="pagina-cargos">
      <div className="cargos-cabecalho">
        <div>
          <h2>Cargos</h2>
          <p>Consulte e gerencie os cargos da empresa.</p>
        </div>

        <div className="cargos-total">
          <BriefcaseBusiness size={20} />
          <span>{cargos.length} cargos</span>
        </div>
      </div>

      {mensagem && (
        <div className="cargos-mensagem" role="status">
          {mensagem}
        </div>
      )}

      {administrador && (
        <div className="cargos-painel">
          <div className="cargos-painel-titulo">
            <div>
              <h3>{editando ? 'Editar cargo' : 'Novo cargo'}</h3>
              <p>Preencha as informações do cargo.</p>
            </div>

            {editando && (
              <button
                type="button"
                className="cargos-cancelar-icone"
                onClick={limparFormulario}
                aria-label="Cancelar edição"
              >
                <X size={20} />
              </button>
            )}
          </div>

          <form onSubmit={salvarCargo}>
            <div className="cargos-form-grid">
              <div className="cargos-campo">
                <label htmlFor="nome-cargo">Nome do cargo</label>
                <input
                  id="nome-cargo"
                  type="text"
                  value={nome}
                  onChange={(event) => setNome(event.target.value)}
                  placeholder="Ex.: Analista de Sistemas"
                  required
                />
              </div>

              <div className="cargos-campo">
                <label htmlFor="salario-base">Salário-base (R$)</label>
                <input
                  id="salario-base"
                  type="number"
                  min="0"
                  step="0.01"
                  value={salarioBase}
                  onChange={(event) => setSalarioBase(event.target.value)}
                  placeholder="Ex.: 3500.00"
                  required
                />
              </div>

              <div className="cargos-campo cargos-campo-descricao">
                <label htmlFor="descricao-cargo">Descrição</label>
                <input
                  id="descricao-cargo"
                  type="text"
                  value={descricao}
                  onChange={(event) => setDescricao(event.target.value)}
                  placeholder="Descreva as responsabilidades do cargo"
                />
              </div>
            </div>

            <label className="cargos-checkbox">
              <input
                type="checkbox"
                checked={ativo}
                onChange={(event) => setAtivo(event.target.checked)}
              />
              <span>Cargo ativo</span>
            </label>

            <div className="cargos-form-acoes">
              <button
                type="submit"
                className="cargos-botao-principal"
                disabled={salvando}
              >
                <Plus size={18} />
                {salvando
                  ? 'Salvando...'
                  : editando
                    ? 'Salvar alterações'
                    : 'Cadastrar cargo'}
              </button>

              {editando && (
                <button
                  type="button"
                  className="cargos-botao-secundario"
                  onClick={limparFormulario}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="cargos-lista-painel">
        <div className="cargos-lista-titulo">
          <div>
            <h3>Cargos cadastrados</h3>
            <p>Lista de todos os cargos registrados.</p>
          </div>
        </div>

        {carregando ? (
          <p className="cargos-vazio">Carregando cargos...</p>
        ) : cargos.length === 0 ? (
          <div className="cargos-vazio">
            <BriefcaseBusiness size={32} />
            <strong>Nenhum cargo cadastrado</strong>
            <span>Os cargos adicionados aparecerão aqui.</span>
          </div>
        ) : (
          <div className="cargos-tabela-container">
            <table className="cargos-tabela">
              <thead>
                <tr>
                  <th>Cargo</th>
                  <th>Descrição</th>
                  <th>Salário-base</th>
                  <th>Status</th>
                  {administrador && <th>Ações</th>}
                </tr>
              </thead>

              <tbody>
                {cargos.map((cargo) => (
                  <tr key={cargo.id_cargo}>
                    <td>
                      <div className="cargos-nome">
                        <div className="cargos-icone">
                          <BriefcaseBusiness size={18} />
                        </div>
                        <strong>{cargo.nome}</strong>
                      </div>
                    </td>

                    <td>{cargo.descricao || 'Sem descrição'}</td>

                    <td className="cargos-salario">
                      {formatarSalario(cargo.salario_base)}
                    </td>

                    <td>
                      <span
                        className={`cargos-status ${
                          cargo.ativo ? 'ativo' : 'inativo'
                        }`}
                      >
                        {cargo.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>

                    {administrador && (
                      <td>
                        <div className="cargos-acoes">
                          <button
                            type="button"
                            onClick={() => prepararEdicao(cargo)}
                            title="Editar"
                            aria-label="Editar cargo"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => excluirCargo(cargo.id_cargo)}
                            title="Excluir"
                            aria-label="Excluir cargo"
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

export default Cargos
