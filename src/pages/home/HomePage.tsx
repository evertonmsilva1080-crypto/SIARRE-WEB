import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import {
  AlertCircle,
  ClipboardList,
  FileCheck2,
  LogOut,
  Network,
  RefreshCw,
  ShieldCheck,
  UserRound,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AppSidebar } from '@/components/AppSidebar'
import { API_BASE_URL } from '@/lib/api'
import '../../App.css'
import './HomePage.css'

type RiskLevel = 'ALTO' | 'MEDIO' | 'BAIXO'
type Victim = { id: number; name: string; socialName: string | null }
type Aggressor = { id: number; name: string; socialName: string | null }
type Assessment = {
  id: number
  victimId: number
  aggressorId: number
  score: number | null
  createdTime: string | null
  suggestedRiskLevel: RiskLevel | null
  validatedRiskLevel: RiskLevel | null
  agreesWithSuggestedRisk: boolean | null
  validatedIn: string | null
  userId: number | null
}
type Relationship = {
  id: number
  victimId: number
  aggressorId: number
  romanticRelationship: string | null
  familyRelationship: string | null
  domesticRelationship: string | null
}
type Question = {
  id: number
  texto: string
  typeQuestion: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE'
  optionIds: number[]
  required: boolean
}
type LoadResult<T> = { items: T[] | null; error: string | null; unauthorized: boolean }
type HomeData = {
  victims: LoadResult<Victim>
  aggressors: LoadResult<Aggressor>
  assessments: LoadResult<Assessment>
  relationships: LoadResult<Relationship>
  questions: LoadResult<Question>
}

async function getList<T>(path: string, token: string): Promise<LoadResult<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        Authorization: `${sessionStorage.getItem('siarre.tokenType') ?? 'Bearer'} ${token}`,
      },
    })
    const body = await response.json().catch(() => null) as { message?: string } | T[] | null
    if (response.status === 401) return { items: null, error: 'A sessão expirou.', unauthorized: true }
    if (!response.ok) {
      const message = body && !Array.isArray(body) && 'message' in body ? body.message : null
      return { items: null, error: message ?? 'Não foi possível carregar este recurso.', unauthorized: false }
    }
    return { items: Array.isArray(body) ? body as T[] : [], error: null, unauthorized: false }
  } catch {
    return { items: null, error: 'Não foi possível conectar à API.', unauthorized: false }
  }
}

function riskName(level: RiskLevel | null) {
  if (level === 'ALTO') return 'Alto'
  if (level === 'MEDIO') return 'Médio'
  if (level === 'BAIXO') return 'Baixo'
  return null
}

function dateTime(value: string | null) {
  if (!value) return 'Data indisponível'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Data indisponível' : new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function ResultMessage({ loading, error, empty, hasItems }: { loading: boolean; error: string | null; empty: string; hasItems: boolean }) {
  if (loading) return <p className="home-state" role="status">Carregando dados da API…</p>
  if (error) return <p className="home-state home-state--error"><AlertCircle aria-hidden="true" size={17} /> {error}</p>
  if (!hasItems) return <p className="home-state">{empty}</p>
  return null
}

function HomePage() {
  const [data, setData] = useState<HomeData | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessionExpired, setSessionExpired] = useState(false)
  const [refreshVersion, setRefreshVersion] = useState(0)
  const email = sessionStorage.getItem('siarre.userEmail')
  const token = sessionStorage.getItem('siarre.accessToken')
  const previewMode = import.meta.env.DEV && new URLSearchParams(window.location.search).get('preview') === '1'

  useEffect(() => {
    if (!token) {
      if (previewMode) {
        setData(null)
        setLoading(false)
        return
      }
      window.location.replace('/login')
      return
    }

    let active = true
    setLoading(true)
    setSessionExpired(false)
    const requests = Promise.all([
      getList<Victim>('/victim/all?page=0&size=5', token),
      getList<Aggressor>('/aggressor/all?page=0&size=5', token),
      getList<Assessment>('/assessment?page=0&size=5&sort=createdDate,desc', token),
      getList<Relationship>('/relation', token),
      getList<Question>('/question?page=0&size=5', token),
    ])

    requests.then(([victims, aggressors, assessments, relationships, questions]) => {
      if (!active) return
      if ([victims, aggressors, assessments, relationships, questions].some((result) => result.unauthorized)) {
        sessionStorage.removeItem('siarre.accessToken')
        sessionStorage.removeItem('siarre.tokenType')
        sessionStorage.removeItem('siarre.userEmail')
        setSessionExpired(true)
      }
      setData({ victims, aggressors, assessments, relationships, questions })
    }).finally(() => {
      if (active) setLoading(false)
    })

    return () => { active = false }
  }, [token, previewMode, refreshVersion])

  function logout() {
    sessionStorage.removeItem('siarre.accessToken')
    sessionStorage.removeItem('siarre.tokenType')
    sessionStorage.removeItem('siarre.userEmail')
    window.location.assign('/login')
  }

  function updateReviewedAssessment(updated: Assessment) {
    setData((current) => current && ({
      ...current,
      assessments: {
        ...current.assessments,
        items: current.assessments.items?.map((item) => item.id === updated.id ? updated : item) ?? null,
      },
    }))
  }

  return (
    <div className="home-shell">
      <AppSidebar activeItem="overview" authenticated={Boolean(token)} onLogout={logout} />

      <div className="home-workspace">
        <header className="home-topbar">
          <span className="home-topbar-context">SIARRE <span>/</span> Visão geral</span>
          <div className="home-account"><span className="home-account-email">{email ?? (previewMode ? 'Pré-visualização local' : 'Conta autenticada')}</span>{token ? <button className="home-logout" onClick={logout} type="button"><LogOut aria-hidden="true" size={15} /> Sair</button> : <a className="home-logout" href="/login">Ir para login</a>}</div>
        </header>

        <main className="home-content" id="visao-geral">
          <div className="home-page-heading">
            <div><h1>Visão geral</h1><p>{previewMode ? 'Prévia da área de atendimento do SIARRE.' : 'Dados carregados diretamente dos módulos disponíveis na API.'}</p></div>
            <div className="home-heading-actions">{!previewMode && <Button className="home-refresh" disabled={loading} onClick={() => setRefreshVersion((version) => version + 1)} size="sm" type="button"><RefreshCw aria-hidden="true" size={15} /> Atualizar</Button>}</div>
          </div>

          {previewMode && <div className="home-preview-message" role="status"><ShieldCheck aria-hidden="true" size={18} /><span>Pré-visualização local sem login. Nenhum dado foi carregado; entre para consultar as informações reais da API.</span></div>}
          {sessionExpired && <div className="home-session-message" role="alert"><AlertCircle aria-hidden="true" size={18} /><span>Sua sessão expirou. <a href="/login">Entre novamente</a> para carregar os dados.</span></div>}

          <section aria-label="Resumo das consultas atuais" className="home-summary-strip">
            <SummaryItem icon={UserRound} label="Vítimas nesta consulta" value={data?.victims.items?.length} loading={loading} />
            <SummaryItem icon={UsersRound} label="Agressores nesta consulta" value={data?.aggressors.items?.length} loading={loading} />
            <SummaryItem icon={FileCheck2} label="Avaliações nesta consulta" value={data?.assessments.items?.length} loading={loading} />
            <SummaryItem icon={Network} label="Vínculos retornados" value={data?.relationships.items?.length} loading={loading} />
          </section>
          <p className="home-summary-note">{previewMode ? 'Os indicadores ficam vazios nesta prévia. A API exige autenticação para retornar dados.' : 'As listas de vítimas, agressores, avaliações e perguntas mostram a primeira página retornada pela API. Os números acima não representam o total geral.'}</p>

          <section aria-labelledby="assessment-heading" className="home-panel home-assessments" id="avaliacoes">
            <div className="home-panel-heading"><h2 id="assessment-heading">Avaliações FONAR</h2><div className="home-panel-tools"><span className="home-panel-meta">Mais recentes · até 5</span>{token && !previewMode && <a className="home-manage-link" href="/avaliacoes/nova"><FileCheck2 aria-hidden="true" size={14} /> Nova avaliação</a>}</div></div>
            <ResultMessage loading={loading} error={data?.assessments.error ?? null} empty={previewMode ? 'Entre para carregar as avaliações da API.' : 'Nenhuma avaliação foi retornada pela API.'} hasItems={Boolean(data?.assessments.items?.length)} />
            {data?.assessments.items && data.assessments.items.length > 0 && <div className="home-table-wrap"><table className="home-table"><thead><tr><th>Avaliação</th><th>Registro</th><th>Risco sugerido</th><th>Risco validado</th><th>Vínculo</th></tr></thead><tbody>
              {data.assessments.items.map((assessment) => <tr key={assessment.id}><td><strong>#{assessment.id}</strong><small>{assessment.score == null ? 'Sem pontuação' : `Pontuação ${assessment.score}`}</small></td><td>{dateTime(assessment.createdTime)}</td><td><RiskBadge level={assessment.suggestedRiskLevel} /></td><td>{assessment.validatedRiskLevel ? <RiskBadge level={assessment.validatedRiskLevel} /> : <span className="home-pending">Sem validação</span>}{token && assessment.suggestedRiskLevel && <RiskReviewControl assessment={assessment} token={token} onReviewed={updateReviewedAssessment} />}</td><td><span className="home-record-link">Vítima #{assessment.victimId}<br />Agressor #{assessment.aggressorId}</span></td></tr>)}
            </tbody></table></div>}
            <p className="home-data-note"><ShieldCheck aria-hidden="true" size={16} /> Pontuação e risco sugerido são experimentais no projeto; não representam classificação oficial do FONAR.</p>
          </section>

          <div className="home-list-grid">
            <DataSection id="vitimas" title="Vítimas" meta="Primeira página · até 5" href="/vitimas" loading={loading} error={data?.victims.error ?? null} empty={previewMode ? 'Entre para carregar os registros da API.' : 'Nenhuma vítima foi retornada pela API.'} hasItems={Boolean(data?.victims.items?.length)}>
              {data?.victims.items?.map((victim) => <div className="home-record-row" key={victim.id}><span className="home-record-symbol home-record-symbol--violet"><UserRound aria-hidden="true" size={17} /></span><span className="home-record-main"><strong>{victim.socialName || victim.name}</strong><small>Registro #{victim.id}</small></span></div>)}
            </DataSection>
            <DataSection id="agressores" title="Agressores" meta="Primeira página · até 5" href="/agressores" loading={loading} error={data?.aggressors.error ?? null} empty={previewMode ? 'Entre para carregar os registros da API.' : 'Nenhum agressor foi retornado pela API.'} hasItems={Boolean(data?.aggressors.items?.length)}>
              {data?.aggressors.items?.map((aggressor) => <div className="home-record-row" key={aggressor.id}><span className="home-record-symbol home-record-symbol--teal"><UsersRound aria-hidden="true" size={17} /></span><span className="home-record-main"><strong>{aggressor.socialName || aggressor.name}</strong><small>Registro #{aggressor.id}</small></span></div>)}
            </DataSection>
            <DataSection id="vinculos" href="/vinculos" title="Vínculos cadastrados" meta="Retorno atual da API" loading={loading} error={data?.relationships.error ?? null} empty={previewMode ? 'Entre para carregar os vínculos da API.' : 'Nenhum vínculo foi retornado pela API.'} hasItems={Boolean(data?.relationships.items?.length)}>
              {data?.relationships.items?.map((relationship) => <div className="home-record-row" key={relationship.id}><span className="home-record-symbol home-record-symbol--pink"><Network aria-hidden="true" size={17} /></span><span className="home-record-main"><strong>Vítima #{relationship.victimId} · Agressor #{relationship.aggressorId}</strong><small>{[relationship.romanticRelationship, relationship.familyRelationship, relationship.domesticRelationship].filter(Boolean).join(' · ') || `Vínculo #${relationship.id}`}</small></span></div>)}
            </DataSection>
            <DataSection id="perguntas" title="Perguntas FONAR" meta="Primeira página · até 5" loading={loading} error={data?.questions.error ?? null} empty={previewMode ? 'Entre para carregar as perguntas da API.' : 'Nenhuma pergunta foi retornada pela API.'} hasItems={Boolean(data?.questions.items?.length)}>
              {data?.questions.items?.map((question) => <div className="home-record-row home-question-row" key={question.id}><span className="home-record-symbol home-record-symbol--violet"><ClipboardList aria-hidden="true" size={17} /></span><span className="home-record-main"><strong>{question.texto}</strong><small>{question.typeQuestion === 'SINGLE_CHOICE' ? 'Escolha única' : 'Múltipla escolha'} · {question.optionIds.length} opções · {question.required ? 'Obrigatória' : 'Opcional'}</small></span></div>)}
            </DataSection>
          </div>
        </main>

        <footer className="home-footer"><span>SIARRE · Secretaria da Mulher · Sirinhaém, Pernambuco</span><span>Projeto acadêmico em desenvolvimento</span></footer>
      </div>
    </div>
  )
}

function SummaryItem({ icon: Icon, label, value, loading }: { icon: LucideIcon; label: string; value?: number; loading: boolean }) {
  return <div className="home-summary-item"><span className="home-summary-icon"><Icon aria-hidden="true" size={18} /></span><span className="home-summary-copy"><strong>{loading ? '—' : value ?? '—'}</strong><small>{label}</small></span></div>
}

function DataSection({ id, title, meta, href, loading, error, empty, hasItems, children }: { id: string; title: string; meta: string; href?: string; loading: boolean; error: string | null; empty: string; hasItems: boolean; children: ReactNode }) {
  return <section aria-labelledby={`${id}-heading`} className="home-panel home-data-panel" id={id}><div className="home-panel-heading"><h2 id={`${id}-heading`}>{title}</h2><div className="home-panel-tools"><span className="home-panel-meta">{meta}</span>{href && <a className="home-manage-link" href={href}>Gerenciar</a>}</div></div>
    <ResultMessage loading={loading} error={error} empty={empty} hasItems={hasItems} />
    {hasItems && <div className="home-record-list">{children}</div>}
  </section>
}

function RiskBadge({ level }: { level: RiskLevel | null }) {
  return level ? <span className={`home-risk-badge home-risk-badge--${level.toLowerCase()}`}>{riskName(level)}</span> : <span className="home-pending">Não calculado</span>
}

function RiskReviewControl({ assessment, token, onReviewed }: {
  assessment: Assessment
  token: string
  onReviewed: (updated: Assessment) => void
}) {
  const [level, setLevel] = useState<RiskLevel | ''>('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!level || saving) return
    setSaving(true)
    setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/assessment/${assessment.id}/validate-risk`, {
        method: 'POST',
        headers: {
          Authorization: `${sessionStorage.getItem('siarre.tokenType') ?? 'Bearer'} ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agreesWithSuggestedRisk: level === assessment.suggestedRiskLevel,
          validatedRiskLevel: level,
        }),
      })
      if (!response.ok) {
        const body = await response.json().catch(() => null) as { message?: string } | null
        throw new Error(body?.message ?? 'Não foi possível registrar a revisão.')
      }
      onReviewed(await response.json() as Assessment)
      setLevel('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível registrar a revisão.')
    } finally {
      setSaving(false)
    }
  }

  return <details className="home-risk-review">
    <summary>Revisão profissional</summary>
    {assessment.agreesWithSuggestedRisk !== null && assessment.validatedRiskLevel &&
      <small>{assessment.agreesWithSuggestedRisk ? 'Sugestão confirmada' : 'Nível revisado'}</small>}
    <form onSubmit={submit}>
      <label>Nível avaliado
        <select disabled={saving} onChange={(event) => setLevel(event.target.value as RiskLevel | '')} required value={level}>
          <option value="">Selecione</option>
          <option value="BAIXO">Baixo</option>
          <option value="MEDIO">Médio</option>
          <option value="ALTO">Alto</option>
        </select>
      </label>
      <Button disabled={!level || saving} size="sm" type="submit">
        {saving ? 'Salvando…' : level === assessment.suggestedRiskLevel ? 'Confirmar sugestão' : 'Registrar revisão'}
      </Button>
      {error && <small role="alert">{error}</small>}
    </form>
  </details>
}

export { HomePage }
