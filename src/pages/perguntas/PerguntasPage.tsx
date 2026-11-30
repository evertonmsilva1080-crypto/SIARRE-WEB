import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AlertCircle, ArrowLeft, ArrowRight, Check, ClipboardList, Eye, Pencil, Plus, RefreshCw, Save, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AppSidebar } from '@/components/AppSidebar'
import { API_BASE_URL } from '@/lib/api'
import '../../App.css'
import '../home/HomePage.css'
import '../registros/PeopleDirectory.css'
import './PerguntasPage.css'

type QuestionType = 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE'
type QuestionOption = { label: string; value: string; score: number; critical: boolean }
type Question = { id: number; texto: string; typeQuestion: QuestionType; optionIds: number[]; required: boolean }
type QuestionPayload = { texto: string; typeQuestion: QuestionType; optionIds: QuestionOption[]; required: boolean }

const PAGE_SIZE = 20
const EMPTY_OPTION: QuestionOption = { label: '', value: '', score: 0, critical: false }
const EXAMPLE_QUESTIONS: Question[] = [
  { id: 101, texto: 'Pergunta de exemplo para visualizar o cadastro.', typeQuestion: 'SINGLE_CHOICE', optionIds: [1, 2], required: true },
  { id: 102, texto: 'Outro texto ilustrativo para mostrar uma pergunta mais longa na lista.', typeQuestion: 'MULTIPLE_CHOICE', optionIds: [3, 4, 5], required: false },
]

async function request<T>(path: string, token: string, method = 'GET', payload?: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: { Authorization: `${sessionStorage.getItem('siarre.tokenType') ?? 'Bearer'} ${token}`, ...(payload ? { 'Content-Type': 'application/json' } : {}) },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
  })
  const body = await response.json().catch(() => null) as { message?: string; detail?: string } | T | null
  if (response.status === 401) {
    sessionStorage.removeItem('siarre.accessToken')
    sessionStorage.removeItem('siarre.tokenType')
    sessionStorage.removeItem('siarre.userEmail')
    window.location.assign('/login')
    throw new Error('Sua sessão expirou. Entre novamente.')
  }
  if (!response.ok) {
    const message = body && typeof body === 'object' && ('message' in body || 'detail' in body) ? body.message ?? body.detail : null
    if (response.status === 403) throw new Error(method === 'POST' ? 'Seu perfil precisa ser Gerente ou Operador para cadastrar perguntas.' : 'Seu perfil não tem permissão para realizar esta ação.')
    throw new Error(message ?? 'Não foi possível concluir a solicitação à API.')
  }
  return body as T
}

function logout() {
  sessionStorage.removeItem('siarre.accessToken')
  sessionStorage.removeItem('siarre.tokenType')
  sessionStorage.removeItem('siarre.userEmail')
  window.location.assign('/login')
}

function typeLabel(type: QuestionType) { return type === 'SINGLE_CHOICE' ? 'Escolha única' : 'Múltipla escolha' }

export function PerguntasPage() {
  const previewMode = import.meta.env.DEV && window.location.pathname === '/preview/perguntas'
  const token = sessionStorage.getItem('siarre.accessToken')
  const email = sessionStorage.getItem('siarre.userEmail')
  const [questions, setQuestions] = useState<Question[]>(previewMode ? EXAMPLE_QUESTIONS : [])
  const [loading, setLoading] = useState(!previewMode)
  const [page, setPage] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [filter, setFilter] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formOpen, setFormOpen] = useState(previewMode)
  const [editing, setEditing] = useState<Question | null>(null)
  const [replaceOptionsConfirmed, setReplaceOptionsConfirmed] = useState(false)
  const [form, setForm] = useState<QuestionPayload>(previewMode
    ? { texto: 'Exemplo visual de pergunta, não oficial.', typeQuestion: 'SINGLE_CHOICE', optionIds: [{ label: 'Exemplo de opção A', value: 'EXEMPLO_A', score: 0, critical: false }], required: true }
    : { texto: '', typeQuestion: 'SINGLE_CHOICE', optionIds: [{ ...EMPTY_OPTION }], required: true })
  const filteredQuestions = useMemo(() => {
    const normalized = filter.trim().toLocaleLowerCase('pt-BR')
    return normalized ? questions.filter((question) => question.texto.toLocaleLowerCase('pt-BR').includes(normalized)) : questions
  }, [filter, questions])

  useEffect(() => {
    if (previewMode) {
      setQuestions(EXAMPLE_QUESTIONS)
      setHasNext(false)
      setLoading(false)
      return
    }
    if (!token) {
      window.location.replace('/login')
      return
    }
    let active = true
    setLoading(true)
    setError('')
    request<Question[]>(`/question?page=${page}&size=${PAGE_SIZE}&sort=id,asc`, token)
      .then((items) => { if (active) { setQuestions(items); setHasNext(items.length === PAGE_SIZE) } })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : 'Não foi possível carregar as perguntas.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [page, previewMode, refreshVersion, token])

  function openCreate() {
    setEditing(null)
    setReplaceOptionsConfirmed(false)
    setForm({ texto: '', typeQuestion: 'SINGLE_CHOICE', optionIds: [{ ...EMPTY_OPTION }], required: true })
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  function openEdit(question: Question) {
    setEditing(question)
    setReplaceOptionsConfirmed(false)
    setForm({ texto: question.texto, typeQuestion: question.typeQuestion, optionIds: [{ ...EMPTY_OPTION }], required: question.required })
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  function updateOption(index: number, field: keyof QuestionOption, value: string | number | boolean) {
    setForm((current) => ({ ...current, optionIds: current.optionIds.map((option, optionIndex) => optionIndex === index ? { ...option, [field]: value } : option) }))
  }

  function closeForm() {
    setFormOpen(false)
    setEditing(null)
    setError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (previewMode) { setNotice('Esta é uma prévia visual. Nenhuma alteração foi enviada à API.'); return }
    if (!token) { window.location.assign('/login'); return }
    if (editing && !replaceOptionsConfirmed) { setError('Confirme que deseja substituir a lista de opções antes de atualizar.'); return }
    const validOptions = form.optionIds.filter((option) => option.label.trim() && option.value.trim())
    if (validOptions.length !== form.optionIds.length) { setError('Preencha o rótulo e o valor de todas as opções.'); return }
    if (validOptions.length === 0) { setError('Adicione pelo menos uma opção à pergunta.'); return }
    setSaving(true)
    try {
      const result = await request<Question>(editing ? `/question/${editing.id}` : '/question', token, editing ? 'PUT' : 'POST', form)
      setNotice(editing ? `Pergunta #${result.id} atualizada.` : `Pergunta #${result.id} cadastrada.`)
      closeForm()
      setPage(0)
      setRefreshVersion((value) => value + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível salvar a pergunta.')
    } finally { setSaving(false) }
  }

  async function remove(question: Question) {
    if (previewMode || !token) return
    if (!window.confirm(`Excluir a pergunta #${question.id}? Essa ação pode afetar avaliações que usam suas opções.`)) return
    setError('')
    setNotice('')
    setDeletingId(question.id)
    try {
      await request<void>(`/question/${question.id}`, token, 'DELETE')
      setQuestions((current) => current.filter((item) => item.id !== question.id))
      setNotice(`Pergunta #${question.id} excluída.`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível excluir a pergunta.')
    } finally { setDeletingId(null) }
  }

  return <div className="home-shell">
    <AppSidebar activeItem="questions" authenticated={Boolean(token)} onLogout={logout} />
    <div className="home-workspace">
      <header className="home-topbar"><span className="home-topbar-context">SIARRE <span>/</span> FONAR <span>/</span> Perguntas</span><div className="home-account"><span className="home-account-email">{email ?? (previewMode ? 'Pré-visualização local' : 'Conta autenticada')}</span></div></header>
      <main className="home-content questions-content">
        {previewMode && <div className="home-preview-message" role="status"><Eye aria-hidden="true" size={18} /><span>Prévia de interface. As perguntas abaixo são exemplos fictícios para visualização e não representam o questionário oficial do FONAR.</span></div>}
        <div className="home-page-heading"><div><h1>Perguntas FONAR</h1><p>Consulte e mantenha as perguntas e opções usadas nas avaliações.</p></div><div className="questions-heading-actions">{import.meta.env.DEV && !previewMode && <Button className="questions-refresh" nativeButton={false} render={<a href="/preview/perguntas" />} size="sm" type="button" variant="outline"><Eye aria-hidden="true" size={15} /> Prévia</Button>}<Button className="questions-refresh" disabled={loading || previewMode} onClick={() => setRefreshVersion((value) => value + 1)} size="sm" type="button" variant="outline"><RefreshCw aria-hidden="true" size={15} /> Atualizar</Button><Button className="people-create-button" disabled={previewMode} onClick={openCreate} size="sm" type="button"><Plus aria-hidden="true" size={16} /> Nova pergunta</Button></div></div>
        {error && <p className="questions-feedback questions-feedback--error" role="alert"><AlertCircle aria-hidden="true" size={17} />{error}</p>}
        {notice && <p className="questions-feedback questions-feedback--success" role="status"><Check aria-hidden="true" size={17} />{notice}</p>}
        {formOpen && <section className="home-panel questions-form-panel" aria-labelledby="question-form-title">
          <div className="home-panel-heading"><div><h2 id="question-form-title">{editing ? `Editar pergunta #${editing.id}` : 'Nova pergunta'}</h2><p className="questions-form-intro">Defina o texto, o formato e as opções de resposta.</p></div><button aria-label="Fechar formulário" className="people-icon-button" onClick={closeForm} type="button"><X aria-hidden="true" size={16} /></button></div>
          {editing && !previewMode && <div className="questions-contract-note"><AlertCircle aria-hidden="true" size={16} /><div><p>A API informa apenas os IDs das opções atuais. Para atualizar, informe novamente a lista completa; rótulos e pontuações não podem ser preenchidos automaticamente.</p><label><input checked={replaceOptionsConfirmed} onChange={(event) => setReplaceOptionsConfirmed(event.target.checked)} type="checkbox" /> Confirmo que a lista enviada substituirá as opções atuais.</label></div></div>}
          <form className="questions-form" onSubmit={submit}>
            <label className="questions-field questions-field--wide"><span>Texto da pergunta <b>*</b></span><textarea disabled={previewMode} maxLength={100} minLength={3} onChange={(event) => setForm((current) => ({ ...current, texto: event.target.value }))} placeholder="Escreva a pergunta (3 a 100 caracteres)" required value={form.texto} /><small>{form.texto.length}/100 caracteres</small></label>
            <label className="questions-field"><span>Formato da resposta <b>*</b></span><select disabled={previewMode} onChange={(event) => setForm((current) => ({ ...current, typeQuestion: event.target.value as QuestionType }))} value={form.typeQuestion}><option value="SINGLE_CHOICE">Escolha única</option><option value="MULTIPLE_CHOICE">Múltipla escolha</option></select></label>
            <label className="questions-required"><input checked={form.required} disabled={previewMode} onChange={(event) => setForm((current) => ({ ...current, required: event.target.checked }))} type="checkbox" /><span><b>Resposta obrigatória</b><small>Indica se é necessário responder antes de continuar.</small></span></label>
            <div className="questions-options questions-field--wide"><div className="questions-options-heading"><div><h3>Opções de resposta</h3><p>O valor de pontuação aceito pela API vai de 0 a 5.</p></div><Button className="questions-add-option" disabled={previewMode} onClick={() => setForm((current) => ({ ...current, optionIds: [...current.optionIds, { ...EMPTY_OPTION }] }))} size="sm" type="button" variant="outline"><Plus aria-hidden="true" size={15} /> Adicionar opção</Button></div>
              {form.optionIds.map((option, index) => <fieldset className="question-option-row" key={index}><legend>Opção {index + 1}</legend><label className="questions-field"><span>Rótulo <b>*</b></span><input disabled={previewMode} onChange={(event) => updateOption(index, 'label', event.target.value)} placeholder="Texto exibido" required value={option.label} /></label><label className="questions-field"><span>Valor <b>*</b></span><input disabled={previewMode} onChange={(event) => updateOption(index, 'value', event.target.value)} placeholder="Valor salvo" required value={option.value} /></label><label className="questions-field"><span>Pontuação <b>*</b></span><input disabled={previewMode} max={5} min={0} onChange={(event) => updateOption(index, 'score', Number(event.target.value))} required type="number" value={option.score} /></label><label className="questions-critical"><input checked={option.critical} disabled={previewMode} onChange={(event) => updateOption(index, 'critical', event.target.checked)} type="checkbox" /><span>Crítica</span></label><button aria-label={`Remover opção ${index + 1}`} className="people-icon-button people-icon-button--danger" disabled={previewMode || form.optionIds.length === 1} onClick={() => setForm((current) => ({ ...current, optionIds: current.optionIds.filter((_, optionIndex) => optionIndex !== index) }))} type="button"><Trash2 aria-hidden="true" size={15} /></button></fieldset>)}
            </div>
            <div className="questions-form-actions"><Button className="people-submit-button" disabled={saving || previewMode} type="submit"><Save aria-hidden="true" size={15} />{previewMode ? 'Prévia somente leitura' : saving ? 'Salvando…' : editing ? 'Salvar alterações' : 'Cadastrar pergunta'}</Button><Button className="people-cancel-button" disabled={saving} onClick={closeForm} type="button" variant="outline">Cancelar</Button></div>
          </form>
        </section>}
        <section className="home-panel questions-list-panel" aria-labelledby="questions-list-title">
          <div className="home-panel-heading"><div><h2 id="questions-list-title">Perguntas cadastradas</h2><p className="questions-form-intro">{previewMode ? 'Conteúdo ilustrativo para conferir a organização da tela.' : 'Resultados retornados pela API.'}</p></div><span className="home-panel-meta">{previewMode ? 'EXEMPLOS' : `${questions.length} nesta página`}</span></div>
          <label className="questions-search"><ClipboardList aria-hidden="true" size={16} /><input aria-label="Filtrar perguntas exibidas" onChange={(event) => setFilter(event.target.value)} placeholder="Filtrar perguntas desta página" value={filter} /><span>{filteredQuestions.length} itens</span></label>
          {loading ? <p className="home-state" role="status">Carregando perguntas da API…</p>
            : !filteredQuestions.length ? <div className="questions-empty"><ClipboardList aria-hidden="true" size={23} /><h3>{filter ? 'Nenhuma pergunta corresponde ao filtro.' : 'Nenhuma pergunta retornada.'}</h3><p>{filter ? 'Experimente outro termo.' : previewMode ? 'A prévia será preenchida quando houver exemplos visuais.' : 'Cadastre uma pergunta ou confirme se há perguntas armazenadas na API.'}</p></div>
              : <div className="questions-table-wrap"><table className="questions-table"><thead><tr><th scope="col">PERGUNTA</th><th scope="col">FORMATO</th><th scope="col">OPÇÕES</th><th scope="col">OBRIGATÓRIA</th><th scope="col">AÇÕES</th></tr></thead><tbody>
                {filteredQuestions.map((question) => <tr key={question.id}>
                  <td><strong>{question.texto}</strong><small>{previewMode ? 'Exemplo visual' : `Registro #${question.id}`}</small></td>
                  <td><span className="questions-type">{typeLabel(question.typeQuestion)}</span></td>
                  <td>{previewMode ? question.optionIds.length : <span className="question-option-ids" title={`IDs: ${question.optionIds.join(', ')}`}>{question.optionIds.length} <small>{question.optionIds.length ? `· ${question.optionIds.slice(0, 3).map((id) => `#${id}`).join(' ')}` : '· Sem opções'}</small></span>}</td>
                  <td><span className={`questions-required-badge${question.required ? ' questions-required-badge--yes' : ''}`}>{question.required ? 'Sim' : 'Não'}</span></td>
                  <td><div className="people-row-actions">{!previewMode && <>
                    <button aria-label={`Editar pergunta ${question.id}`} className="people-icon-button" onClick={() => openEdit(question)} title="Editar" type="button"><Pencil aria-hidden="true" size={15} /></button>
                    <button aria-label={`Excluir pergunta ${question.id}`} className="people-icon-button people-icon-button--danger" disabled={deletingId === question.id} onClick={() => remove(question)} title="Excluir" type="button"><Trash2 aria-hidden="true" size={15} /></button>
                  </>}</div></td>
                </tr>)}
              </tbody></table></div>}
          <div className="questions-pagination"><Button className="people-page-button" disabled={previewMode || page === 0 || loading} onClick={() => setPage((value) => Math.max(0, value - 1))} size="sm" type="button" variant="outline"><ArrowLeft aria-hidden="true" size={15} /> Anterior</Button><span>{previewMode ? 'Pré-visualização' : `Página ${page + 1} · até ${PAGE_SIZE} perguntas`}</span><Button className="people-page-button" disabled={previewMode || !hasNext || loading} onClick={() => setPage((value) => value + 1)} size="sm" type="button" variant="outline">Próxima <ArrowRight aria-hidden="true" size={15} /></Button></div>
          <p className="questions-api-note">A API retorna texto, formato, obrigatoriedade e IDs das opções. Ela não oferece neste momento uma consulta dos rótulos e pontuações das opções cadastradas.</p>
        </section>
      </main>
      <footer className="home-footer"><span>SIARRE · Secretaria da Mulher · Sirinhaém, Pernambuco</span><span>Projeto acadêmico em desenvolvimento</span></footer>
    </div>
  </div>
}
