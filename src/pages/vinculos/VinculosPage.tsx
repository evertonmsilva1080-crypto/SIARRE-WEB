import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, ArrowLeft, Check, LoaderCircle, Network, Plus, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AppSidebar } from '@/components/AppSidebar'
import { API_BASE_URL } from '@/lib/api'
import '../../App.css'
import '../home/HomePage.css'
import './VinculosPage.css'

type Person = { id: number; name: string; socialName?: string | null }
type Relationship = {
  id: number
  victimId: number
  aggressorId: number
  romanticRelationship: string | null
  familyRelationship: string | null
  domesticRelationship: string | null
}
type RelationshipForm = {
  victimId: string
  aggressorId: string
  romanticRelationship: string
  familyRelationship: string
  domesticRelationship: string
}

const EMPTY_FORM: RelationshipForm = {
  victimId: '', aggressorId: '', romanticRelationship: '', familyRelationship: '', domesticRelationship: '',
}
const romanticOptions = ['MARIDO_OU_ESPOSO', 'COMPANHEIRO', 'NAMORADO', 'EX_MARIDO_OU_EX_ESPOSO', 'EX_COMPANHEIRO', 'EX_NAMORADO', 'OUTRO']
const familyOptions = ['PAI', 'MAE', 'PADRASTO', 'MADRASTA', 'IRMAO_OU_IRMA', 'FILHO_OU_FILHA', 'AVO_OU_AVO', 'TIO_OU_TIA', 'PRIMO_OU_PRIMA', 'CUNHADO_OU_CUNHADA', 'SOBRINHO_OU_SOBRINHA', 'ENTEADO_OU_ENTEADA', 'GENRO_OU_NORA', 'OUTRO']
const domesticOptions = ['PESSOA_QUE_RESIDE_NO_MESMO_LAR', 'EX_RESIDENTE_DO_LAR', 'CUIDADOR_OU_CUIDADORA', 'EMPREGADO_OU_EMPREGADA_DOMESTICA', 'OUTRO']
const enumLabels: Record<string, string> = {
  MARIDO_OU_ESPOSO: 'Marido ou esposo', COMPANHEIRO: 'Companheiro', NAMORADO: 'Namorado',
  EX_MARIDO_OU_EX_ESPOSO: 'Ex-marido ou ex-esposo', EX_COMPANHEIRO: 'Ex-companheiro', EX_NAMORADO: 'Ex-namorado',
  PAI: 'Pai', MAE: 'Mãe', PADRASTO: 'Padrasto', MADRASTA: 'Madrasta', IRMAO_OU_IRMA: 'Irmão ou irmã',
  FILHO_OU_FILHA: 'Filho ou filha', AVO_OU_AVO: 'Avó ou avô', TIO_OU_TIA: 'Tio ou tia', PRIMO_OU_PRIMA: 'Primo ou prima',
  CUNHADO_OU_CUNHADA: 'Cunhado ou cunhada', SOBRINHO_OU_SOBRINHA: 'Sobrinho ou sobrinha', ENTEADO_OU_ENTEADA: 'Enteado ou enteada',
  GENRO_OU_NORA: 'Genro ou nora', PESSOA_QUE_RESIDE_NO_MESMO_LAR: 'Reside no mesmo lar', EX_RESIDENTE_DO_LAR: 'Ex-residente do lar',
  CUIDADOR_OU_CUIDADORA: 'Cuidador ou cuidadora', EMPREGADO_OU_EMPREGADA_DOMESTICA: 'Empregado(a) doméstico(a)', OUTRO: 'Outro',
}

function authHeaders(token: string, json = false) {
  return { Authorization: `${sessionStorage.getItem('siarre.tokenType') ?? 'Bearer'} ${token}`, ...(json ? { 'Content-Type': 'application/json' } : {}) }
}

async function request<T>(path: string, token: string, method = 'GET', payload?: unknown): Promise<T> {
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
  const result: T[] = []
  for (let page = 0; ; page += 1) {
    const batch = await request<T[]>(`${path}?page=${page}&size=200&sort=${sort}`, token)
    result.push(...batch)
    if (batch.length < 200) return result
  }
}

function personName(person: Person | undefined) { return person ? person.socialName?.trim() || person.name : 'Cadastro indisponível' }
function label(value: string | null) { return value ? enumLabels[value] ?? value.replaceAll('_', ' ').toLocaleLowerCase('pt-BR') : 'Não informado' }

export function VinculosPage() {
  const token = sessionStorage.getItem('siarre.accessToken')
  const email = sessionStorage.getItem('siarre.userEmail')
  const [victims, setVictims] = useState<Person[]>([])
  const [aggressors, setAggressors] = useState<Person[]>([])
  const [relationships, setRelationships] = useState<Relationship[]>([])
  const [form, setForm] = useState<RelationshipForm>(EMPTY_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    if (!token) { window.location.replace('/login'); return }
    let active = true
    setLoading(true)
    Promise.all([
      loadAll<Person>('/victim/all', token, 'name,asc'),
      loadAll<Person>('/aggressor/all', token, 'name,asc'),
      request<Relationship[]>('/relation', token),
    ]).then(([loadedVictims, loadedAggressors, loadedRelationships]) => {
      if (!active) return
      setVictims(loadedVictims)
      setAggressors(loadedAggressors)
      setRelationships(loadedRelationships)
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Não foi possível carregar os vínculos e cadastros.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token, refresh])

  const knownRelationships = new Set(relationships.map((relationship) => `${relationship.victimId}:${relationship.aggressorId}`))
  const eligibleAggressors = aggressors.filter((aggressor) => !form.victimId || !knownRelationships.has(`${form.victimId}:${aggressor.id}`))

  function update(field: keyof RelationshipForm, value: string) {
    setForm((current) => ({ ...current, [field]: value, ...(field === 'victimId' ? { aggressorId: '' } : {}) }))
  }

  async function createRelationship(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token) return
    setSaving(true)
    setError('')
    setNotice('')
    try {
      await request<Relationship>('/relation', token, 'POST', {
        victimId: Number(form.victimId),
        aggressorId: Number(form.aggressorId),
        romanticRelationship: form.romanticRelationship || null,
        familyRelationship: form.familyRelationship || null,
        domesticRelationship: form.domesticRelationship || null,
      })
      setForm(EMPTY_FORM)
      setNotice('Vínculo criado e associado aos dois cadastros.')
      setRefresh((version) => version + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível criar o vínculo.')
    } finally { setSaving(false) }
  }

  function logout() {
    sessionStorage.removeItem('siarre.accessToken')
    sessionStorage.removeItem('siarre.tokenType')
    sessionStorage.removeItem('siarre.userEmail')
    window.location.assign('/login')
  }

  return <div className="home-shell">
    <AppSidebar activeItem="relationships" authenticated={Boolean(token)} onLogout={logout} />
    <div className="home-workspace">
      <header className="home-topbar"><span className="home-topbar-context">SIARRE <span>/</span> Cadastros <span>/</span> Vínculos</span><span className="home-account-email">{email ?? 'Conta autenticada'}</span></header>
      <main className="home-content relationship-content">
        <div className="home-page-heading relationship-heading">
          <div><p className="assessment-preview-eyebrow">CADASTROS RELACIONADOS</p><h1>Vínculos</h1><p>Associe uma vítima a um agressor e informe as categorias de relação que se aplicam.</p></div>
          <Button className="home-refresh" nativeButton={false} render={<a href="/home#vinculos" />} size="sm" type="button" variant="outline"><ArrowLeft aria-hidden="true" size={15} /> Voltar</Button>
        </div>

        {error && <p className="relationship-feedback relationship-feedback--error" role="alert"><AlertCircle aria-hidden="true" size={17} />{error}</p>}
        {notice && <p className="relationship-feedback relationship-feedback--success" role="status"><Check aria-hidden="true" size={17} />{notice}</p>}
        {loading && <div className="home-panel assessment-loading"><LoaderCircle aria-hidden="true" size={20} /> Carregando vítimas, agressores e vínculos da API.</div>}

        {!loading && <>
          <section className="home-panel relationship-form-panel" aria-labelledby="relationship-form-title">
            <div className="home-panel-heading"><h2 id="relationship-form-title"><Plus aria-hidden="true" size={18} /> Criar vínculo</h2><span className="home-panel-meta">Vítima e agressor são obrigatórios</span></div>
            {(victims.length === 0 || aggressors.length === 0) && <p className="home-state">Cadastre pelo menos uma vítima e um agressor antes de criar o vínculo.</p>}
            {victims.length > 0 && aggressors.length > 0 && <form className="relationship-form" onSubmit={createRelationship}>
              <label><span>Vítima <b>*</b></span><select required value={form.victimId} onChange={(event) => update('victimId', event.target.value)}><option value="">Selecione uma vítima</option>{victims.map((person) => <option key={person.id} value={person.id}>{personName(person)} · #{person.id}</option>)}</select></label>
              <label><span>Agressor <b>*</b></span><select required value={form.aggressorId} onChange={(event) => update('aggressorId', event.target.value)}><option value="">Selecione um agressor</option>{eligibleAggressors.map((person) => <option key={person.id} value={person.id}>{personName(person)} · #{person.id}</option>)}</select></label>
              <SelectField label="Relação afetiva" value={form.romanticRelationship} options={romanticOptions} onChange={(value) => update('romanticRelationship', value)} />
              <SelectField label="Relação familiar" value={form.familyRelationship} options={familyOptions} onChange={(value) => update('familyRelationship', value)} />
              <SelectField label="Relação doméstica" value={form.domesticRelationship} options={domesticOptions} onChange={(value) => update('domesticRelationship', value)} />
              <p className="relationship-form-note">As categorias de relação são opcionais. O vínculo será registrado mesmo quando alguma delas não se aplicar.</p>
              <div className="relationship-form-actions"><Button className="people-submit-button" disabled={saving || !form.victimId || !form.aggressorId} type="submit">{saving ? <><LoaderCircle className="assessment-spinner" size={15} /> Salvando vínculo</> : <><Network size={15} /> Criar vínculo</>}</Button></div>
            </form>}
          </section>

          <section className="home-panel relationship-list-panel" aria-labelledby="relationship-list-title">
            <div className="home-panel-heading"><h2 id="relationship-list-title">Vínculos registrados</h2><div className="home-panel-tools"><span className="home-panel-meta">{relationships.length} registro(s)</span><Button className="home-refresh" disabled={loading} onClick={() => setRefresh((version) => version + 1)} size="sm" type="button"><RefreshCw aria-hidden="true" size={14} /> Atualizar</Button></div></div>
            {relationships.length === 0 ? <p className="home-state">Nenhum vínculo foi retornado pela API.</p> : <div className="home-record-list">{relationships.map((relationship) => <article className="relationship-record" key={relationship.id}>
              <span className="home-record-symbol home-record-symbol--pink"><Network aria-hidden="true" size={17} /></span>
              <span className="home-record-main"><strong>{personName(victims.find((person) => person.id === relationship.victimId))} ↔ {personName(aggressors.find((person) => person.id === relationship.aggressorId))}</strong><small>Vítima #{relationship.victimId} · Agressor #{relationship.aggressorId}</small><span>{[
                relationship.romanticRelationship && `Afetiva: ${label(relationship.romanticRelationship)}`,
                relationship.familyRelationship && `Familiar: ${label(relationship.familyRelationship)}`,
                relationship.domesticRelationship && `Doméstica: ${label(relationship.domesticRelationship)}`,
              ].filter(Boolean).join(' · ') || 'Categorias de relação não informadas'}</span></span>
            </article>)}</div>}
          </section>
        </>}
      </main>
      <footer className="home-footer"><span>SIARRE · Secretaria da Mulher · Sirinhaém, Pernambuco</span><span>Dados de atendimento são confidenciais</span></footer>
    </div>
  </div>
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="relationship-field"><span>{label} <small>Opcional</small></span><select value={value} onChange={(event) => onChange(event.target.value)}><option value="">Não se aplica / não informado</option>{options.map((option) => <option key={option} value={option}>{enumLabels[option] ?? option}</option>)}</select></label>
}
