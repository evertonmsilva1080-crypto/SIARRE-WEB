import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AlertCircle, ArrowLeft, Check, ClipboardList, FileCheck2, Info, LoaderCircle, ShieldCheck, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AppSidebar } from '@/components/AppSidebar'
import { API_BASE_URL } from '@/lib/api'
import '../../App.css'
import '../home/HomePage.css'
import './AvaliacaoPage.css'

type Person = { id: number; name: string; socialName?: string | null }
type AnswerOption = { id: number; label: string }
type Question = {
  id: number
  texto: string
  typeQuestion: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE'
  required: boolean
  options?: AnswerOption[]
  optionIds?: number[]
}
type Assessment = {
  id: number
  victimId: number
  aggressorId: number
  suggestedRiskLevel: 'ALTO' | 'MEDIO' | 'BAIXO' | null
  fonarAnswerDtoList: { id: number; questionId: number; optionId: number }[]
}
type PageState = { victims: Person[]; aggressors: Person[]; questions: Question[] }
type AssessmentDraft = {
  victimId: string
  aggressorId: string
  answers: Record<number, number[]>
  assessmentId: number | null
}

function readDraft(key: string): AssessmentDraft | null {
  try {
    const raw = sessionStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AssessmentDraft> & { assessment?: { id?: number } }
    const assessmentId = parsed.assessmentId ?? parsed.assessment?.id
    return {
      victimId: typeof parsed.victimId === 'string' ? parsed.victimId : '',
      aggressorId: typeof parsed.aggressorId === 'string' ? parsed.aggressorId : '',
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      assessmentId: typeof assessmentId === 'number' ? assessmentId : null,
    }
  } catch {
    return null
  }
}

function authHeaders(token: string, json = false) {
  return {
    Authorization: `${sessionStorage.getItem('siarre.tokenType') ?? 'Bearer'} ${token}`,
    ...(json ? { 'Content-Type': 'application/json' } : {}),
  }
}

async function apiRequest<T>(path: string, token: string, method = 'GET', payload?: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: authHeaders(token, payload !== undefined),
    ...(payload !== undefined ? { body: JSON.stringify(payload) } : {}),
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
    throw new Error(message ?? `A API não concluiu a solicitação (HTTP ${response.status}).`)
  }
  return body as T
}

async function loadAll<T>(path: string, token: string, sort: string): Promise<T[]> {
  const pageSize = 200
  const items: T[] = []
  for (let page = 0; ; page += 1) {
    const batch = await apiRequest<T[]>(`${path}?page=${page}&size=${pageSize}&${sort}`, token)
    if (!Array.isArray(batch)) throw new Error('A API retornou uma lista em formato inesperado.')
    items.push(...batch)
    if (batch.length < pageSize) return items
  }
}

function displayName(person: Person) { return person.socialName?.trim() || person.name }

function logout() {
  sessionStorage.removeItem('siarre.accessToken')
  sessionStorage.removeItem('siarre.tokenType')
  sessionStorage.removeItem('siarre.userEmail')
  window.location.assign('/login')
}

function riskLabel(level: Assessment['suggestedRiskLevel']) {
  if (level === 'ALTO') return 'Alto'
  if (level === 'MEDIO') return 'Médio'
  if (level === 'BAIXO') return 'Baixo'
  return 'Não calculado'
}

export function AvaliacaoPage() {
  const token = sessionStorage.getItem('siarre.accessToken')
  const email = sessionStorage.getItem('siarre.userEmail')
  const draftKey = `siarre.assessmentDraft.${email ?? 'session'}`
  const [savedDraft] = useState(() => readDraft(draftKey))
  const [data, setData] = useState<PageState | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [victimId, setVictimId] = useState(savedDraft?.victimId ?? '')
  const [aggressorId, setAggressorId] = useState(savedDraft?.aggressorId ?? '')
  const [answers, setAnswers] = useState<Record<number, number[]>>(savedDraft?.answers ?? {})
  const [assessmentId, setAssessmentId] = useState<number | null>(savedDraft?.assessmentId ?? null)
  const [saving, setSaving] = useState(false)
  const [complete, setComplete] = useState<Assessment | null>(null)

  useEffect(() => {
    if (complete) {
      sessionStorage.removeItem(draftKey)
      return
    }
    const draft: AssessmentDraft = { victimId, aggressorId, answers, assessmentId }
    sessionStorage.setItem(draftKey, JSON.stringify(draft))
  }, [draftKey, victimId, aggressorId, answers, assessmentId, complete])

  useEffect(() => {
    if (!token) {
      window.location.replace('/login')
      return
    }
    let active = true
    setLoading(true)
    setLoadError('')
    setData(null)
    Promise.all([
      loadAll<Person>('/victim/all', token, 'sort=name,asc&sort=id,asc'),
      loadAll<Person>('/aggressor/all', token, 'sort=name,asc&sort=id,asc'),
      loadAll<Question>('/question', token, 'sort=id,asc'),
      savedDraft?.assessmentId ? apiRequest<Assessment>(`/assessment/${savedDraft.assessmentId}`, token) : null,
    ]).then(([victims, aggressors, questions, resumed]) => {
      if (!active) return
      if (resumed?.suggestedRiskLevel) {
        setComplete(resumed)
        return
      }
      if (questions.some((question) => (question.required && !question.options?.length)
        || !Array.isArray(question.options)
        || (question.optionIds && question.optionIds.length !== question.options.length)
        || question.options.some((option) => !option.label?.trim()))) {
        setLoadError('A API retornou perguntas com opções incompletas. Tente carregar o formulário novamente.')
        return
      }
      setData({ victims, aggressors, questions })
    }).catch((cause: unknown) => {
      if (active) setLoadError(cause instanceof Error ? cause.message : 'Não foi possível carregar os dados do formulário.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token, loadAttempt, savedDraft])

  const validAnswers = useMemo(() => Object.fromEntries((data?.questions ?? []).map((question) => {
    const draftOptions = answers[question.id]
    const selected = Array.isArray(draftOptions)
      ? question.options?.filter((option) => draftOptions.includes(option.id)).map((option) => option.id) ?? []
      : []
    return [question.id, question.typeQuestion === 'SINGLE_CHOICE' ? selected.slice(0, 1) : selected]
  })), [answers, data])
  const answeredCount = Object.values(validAnswers).filter((selected) => selected.length > 0).length
  const selectedVictim = data?.victims.find((person) => String(person.id) === victimId)
  const selectedAggressor = data?.aggressors.find((person) => String(person.id) === aggressorId)
  const readyForQuestions = Boolean(selectedVictim && selectedAggressor && data?.questions.length && !loadError)
  const unanswered = data?.questions.filter((question) => question.required && !validAnswers[question.id]?.length) ?? []
  const inputsLocked = saving || assessmentId !== null

  function toggleAnswer(question: Question, optionId: number) {
    if (inputsLocked || complete) return
    setAnswers((current) => {
      const selected = validAnswers[question.id] ?? []
      const next = question.typeQuestion === 'SINGLE_CHOICE'
        ? [optionId]
        : selected.includes(optionId) ? selected.filter((id) => id !== optionId) : [...selected, optionId]
      return { ...current, [question.id]: next }
    })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (saving || !token || !data || !readyForQuestions) return
    if (unanswered.length) {
      setError(`Responda as ${unanswered.length} pergunta(s) obrigatória(s) antes de finalizar.`)
      document.getElementById(`assessment-question-${unanswered[0].id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setSaving(true)
    try {
      const current = assessmentId === null
        ? await apiRequest<Assessment>('/assessment', token, 'POST', { victimId: Number(victimId), aggressorId: Number(aggressorId) })
        : await apiRequest<Assessment>(`/assessment/${assessmentId}`, token)
      if (assessmentId === null) {
        setAssessmentId(current.id)
        sessionStorage.setItem(draftKey, JSON.stringify({ victimId, aggressorId, answers: validAnswers, assessmentId: current.id }))
      }
      if (current.suggestedRiskLevel) {
        setComplete(current)
        return
      }
      if (String(current.victimId) !== victimId || String(current.aggressorId) !== aggressorId) {
        throw new Error('A vítima ou o agressor da avaliação mudou na API.')
      }

      const persisted = new Set(current.fonarAnswerDtoList.map((answer) => `${answer.questionId}:${answer.optionId}`))
      for (const question of data.questions) {
        for (const optionId of validAnswers[question.id] ?? []) {
          const key = `${question.id}:${optionId}`
          if (persisted.has(key)) continue
          await apiRequest(`/assessment/${current.id}/answers`, token, 'POST', { questionId: question.id, optionId })
        }
      }
      const finalized = await apiRequest<Assessment>(`/assessment/${current.id}/classify`, token, 'POST')
      if (!finalized?.suggestedRiskLevel) {
        throw new Error('A API ainda não confirmou a classificação.')
      }
      setComplete(finalized)
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível enviar a avaliação.'
      setError(`${message} As respostas continuam preenchidas nesta sessão. Tente novamente para retomar o envio.`)
    } finally { setSaving(false) }
  }

  return <div className="home-shell">
    <AppSidebar activeItem="assessments" authenticated={Boolean(token)} onLogout={logout} />
    <div className="home-workspace">
      <header className="home-topbar"><span className="home-topbar-context">SIARRE <span>/</span> FONAR <span>/</span> Nova avaliação</span><span className="home-account-email">{email ?? 'Conta autenticada'}</span></header>
      <main className="home-content assessment-preview-content">
        <div className="home-page-heading assessment-preview-heading">
          <div><p className="assessment-preview-eyebrow">REGISTRO DE ATENDIMENTO</p><h1>Avaliação FONAR</h1><p>Registre as respostas informadas durante o atendimento, respeitando o tempo e as escolhas da pessoa atendida.</p></div>
          <Button className="home-refresh" nativeButton={false} render={<a href="/home#avaliacoes" />} size="sm" type="button" variant="outline"><ArrowLeft aria-hidden="true" size={15} /> Voltar</Button>
        </div>

        {!complete && <div className="assessment-preview-notice" role="status"><ShieldCheck aria-hidden="true" size={18} /><span>Use esta tela durante um atendimento reservado. O envio começa ao selecionar “Finalizar avaliação”.</span></div>}

        {loadError && <div className="assessment-preview-notice assessment-preview-notice--error"><Info aria-hidden="true" size={18} /><span role="alert">{loadError}</span><Button onClick={() => setLoadAttempt((attempt) => attempt + 1)} size="sm" type="button" variant="outline">Tentar novamente</Button></div>}
        {loading ? <div className="home-panel assessment-loading"><LoaderCircle aria-hidden="true" size={20} /> Carregando vítimas, agressores e perguntas.</div> : null}

        {complete && <section className="home-panel assessment-complete" aria-labelledby="assessment-complete-title"><span className="assessment-complete-icon"><Check aria-hidden="true" size={20} /></span><div role="status"><h2 id="assessment-complete-title">Avaliação salva e finalizada</h2><p>Avaliação #{complete.id} · Risco sugerido: <strong>{riskLabel(complete.suggestedRiskLevel)}</strong></p><small>A classificação de risco do SIARRE é experimental e precisa de revisão profissional.</small></div><Button className="home-refresh" nativeButton={false} render={<a href="/home#avaliacoes" />} size="sm" type="button" variant="outline">Ver avaliações</Button></section>}

        {!loading && data && !complete && <>
          <section className="home-panel assessment-person-card" aria-labelledby="assessment-person-title">
            <div className="assessment-person-icon"><UserRound aria-hidden="true" size={20} /></div>
            <div className="assessment-person-main"><p className="assessment-preview-eyebrow">PESSOA ATENDIDA</p><h2 id="assessment-person-title">{selectedVictim ? displayName(selectedVictim) : 'Selecione uma vítima'}</h2><p>{selectedVictim ? `Registro #${selectedVictim.id}` : 'A avaliação ficará vinculada ao cadastro selecionado.'}</p></div>
            <div className="assessment-person-selects">
              <label><span>Vítima <b>*</b></span><select disabled={inputsLocked} onChange={(event) => setVictimId(event.target.value)} required value={victimId}><option value="">Selecione uma vítima</option>{data.victims.map((person) => <option key={person.id} value={person.id}>{displayName(person)} · #{person.id}</option>)}</select></label>
              <label><span>Agressor relacionado <b>*</b></span><select disabled={inputsLocked} onChange={(event) => setAggressorId(event.target.value)} required value={aggressorId}><option value="">Selecione um agressor</option>{data.aggressors.map((person) => <option key={person.id} value={person.id}>{displayName(person)} · #{person.id}</option>)}</select></label>
            </div>
            {selectedAggressor && <p className="assessment-selected-aggressor">Vinculada a <strong>{displayName(selectedAggressor)}</strong> · Registro #{selectedAggressor.id}</p>}
          </section>

          {data.victims.length === 0 && <p className="home-state">Cadastre uma vítima antes de iniciar uma avaliação.</p>}
          {data.aggressors.length === 0 && <p className="home-state">Cadastre um agressor antes de iniciar uma avaliação.</p>}
          {data.questions.length === 0 && <p className="home-state home-state--error">A API não retornou perguntas FONAR para esta avaliação.</p>}

          {readyForQuestions && <>
            <div className="assessment-preview-progress" aria-label={`${answeredCount} de ${data.questions.length} perguntas respondidas`}>
              <div><span><ClipboardList aria-hidden="true" size={16} /> Perguntas respondidas</span><strong>{answeredCount} <small>/ {data.questions.length}</small></strong></div>
              <div className="assessment-progress-track"><span style={{ width: `${data.questions.length ? (answeredCount / data.questions.length) * 100 : 0}%` }} /></div>
              <p>As respostas obrigatórias precisam ser preenchidas antes de finalizar.</p>
            </div>

            <form className="assessment-question-list" onSubmit={submit}>
              {data.questions.map((question, index) => <fieldset className="home-panel assessment-question-card" disabled={inputsLocked} id={`assessment-question-${question.id}`} key={question.id}>
                <legend><span className="assessment-question-number">{String(index + 1).padStart(2, '0')}</span></legend>
                <div className="assessment-question-heading"><div><p>Pergunta {index + 1} <span>·</span> {question.typeQuestion === 'SINGLE_CHOICE' ? 'Escolha uma opção' : 'Pode escolher mais de uma'}</p><h2>{question.texto}</h2></div>{question.required && <span className="assessment-required">Obrigatória</span>}</div>
                <div className={`assessment-answer-options${question.typeQuestion === 'MULTIPLE_CHOICE' ? ' assessment-answer-options--multiple' : ''}`}>
                  {(question.options ?? []).map((option) => {
                    const checked = validAnswers[question.id]?.includes(option.id) ?? false
                    return <label className={`assessment-answer-option${checked ? ' assessment-answer-option--selected' : ''}`} key={option.id}>
                      <input checked={checked} onChange={() => toggleAnswer(question, option.id)} type={question.typeQuestion === 'SINGLE_CHOICE' ? 'radio' : 'checkbox'} name={`question-${question.id}`} />
                      <span>{option.label}</span>
                      {checked && <Check aria-hidden="true" className="assessment-answer-check" size={15} />}
                    </label>
                  })}
                </div>
              </fieldset>)}

              <section className="assessment-preview-endnote"><ShieldCheck aria-hidden="true" size={19} /><p><strong>Atendimento com acolhimento.</strong> Registre o que foi relatado sem pressionar a pessoa a responder. Não deixe o formulário aberto ou visível a terceiros.</p></section>
              {assessmentId !== null && <p className="assessment-resume-note">Avaliação #{assessmentId} em andamento.</p>}
              {unanswered.length > 0 && <p className="assessment-resume-note">Perguntas obrigatórias pendentes: {unanswered.length}.</p>}
              {error && <p className="assessment-feedback assessment-feedback--error" role="alert"><AlertCircle aria-hidden="true" size={17} />{error}</p>}
              <div className="assessment-preview-actions"><a className="assessment-secondary-action" href="/home#avaliacoes">Voltar ao painel</a><button className="assessment-primary-action" disabled={saving || unanswered.length > 0} type="submit">{saving ? <><LoaderCircle aria-hidden="true" className="assessment-spinner" size={16} /> Salvando avaliação</> : <><FileCheck2 aria-hidden="true" size={16} /> {assessmentId === null ? 'Finalizar avaliação' : 'Retomar envio'}</>}</button></div>
            </form>
          </>}
        </>}
      </main>
      <footer className="home-footer"><span>SIARRE · Secretaria da Mulher · Sirinhaém, Pernambuco</span><span>Dados de atendimento são confidenciais</span></footer>
    </div>
  </div>
}
