import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Select } from '@base-ui/react/select'
import { AlertCircle, ArrowLeft, ArrowRight, Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AppSidebar } from '@/components/AppSidebar'
import { API_BASE_URL } from '@/lib/api'
import '../../App.css'
import '../home/HomePage.css'
import './PeopleDirectory.css'

type PersonKind = 'victim' | 'aggressor'
type VictimRecord = {
  id: number; name: string; socialName: string | null; cpf: string | null; dateOfBirth: string | null
  genderIdentity: string | null; sexualOrientation: string | null; education: string | null; nationality: string | null
  relationshipVictimAggressors?: unknown[]; fonarAssessmentList?: unknown[]
}
type AggressorRecord = {
  id: number; name: string; socialName: string | null; dateOfBirth: string | null; age: number | null
  genderIdentity: string | null; sexualOrientation: string | null; education: string | null; nationality: string | null
  relationshipVictimAggressorList?: unknown[]
}
type PersonRecord = VictimRecord | AggressorRecord
type PersonForm = {
  name: string; socialName: string; cpf: string; dateOfBirth: string; age: string
  genderIdentity: string; sexualOrientation: string; education: string; nationality: string
}

const PAGE_SIZE = 10
const BLANK_FORM: PersonForm = { name: '', socialName: '', cpf: '', dateOfBirth: '', age: '', genderIdentity: '', sexualOrientation: '', education: '', nationality: '' }

const victimGenders = ['MULHER_CIS', 'MULHER_TRANS', 'TRAVESTI', 'PESSOA_NAO_BINARIA', 'PREFIRO_NAO_INFORMAR', 'OUTRA']
const aggressorGenders = ['HOMEM_CIS', 'HOMEM_TRANS', 'PESSOA_TRANS_MASCULINA', 'MULHER_CIS', 'MULHER_TRANS', 'TRAVESTI', 'PESSOA_NAO_BINARIA', 'PREFIRO_NAO_INFORMAR', 'OUTRA']
const orientations = ['HETEROSSEXUAL', 'LESBICA', 'BISSEXUAL', 'ASSEXUAL', 'PANSEXUAL', 'PREFIRO_NAO_INFORMAR', 'OUTRO']
const educationLevels = ['NAO_DEFINIDA_SEM_ALFABETIZACAO', 'NAO_DEFINIDA_COM_ALFABETIZACAO', 'FUNDAMENTAL_INCOMPLETO', 'FUNDAMENTAL_COMPLETO', 'MEDIO_INCOMPLETO', 'MEDIO_COMPLETO', 'SUPERIOR_INCOMPLETO', 'SUPERIOR_COMPLETO', 'POS_GRADUACAO_INCOMPLETA', 'POS_GRADUACAO_COMPETA', 'PREFIRO_NAO_INFORMAR', 'OUTRO']
const nationalities = ['BRASILEIRA', 'APATRIADA', 'OUTRO']
const enumLabels: Record<string, string> = {
  MULHER_CIS: 'Mulher cis', MULHER_TRANS: 'Mulher trans', TRAVESTI: 'Travesti', PESSOA_NAO_BINARIA: 'Pessoa não binária',
  PREFIRO_NAO_INFORMAR: 'Prefiro não informar', OUTRA: 'Outra', HOMEM_CIS: 'Homem cis', HOMEM_TRANS: 'Homem trans',
  PESSOA_TRANS_MASCULINA: 'Pessoa trans masculina', HETEROSSEXUAL: 'Heterossexual', LESBICA: 'Lésbica', BISSEXUAL: 'Bissexual',
  ASSEXUAL: 'Assexual', PANSEXUAL: 'Pansexual', OUTRO: 'Outro', NAO_DEFINIDA_SEM_ALFABETIZACAO: 'Sem alfabetização',
  NAO_DEFINIDA_COM_ALFABETIZACAO: 'Alfabetizada sem escolarização definida', FUNDAMENTAL_INCOMPLETO: 'Ensino fundamental incompleto',
  FUNDAMENTAL_COMPLETO: 'Ensino fundamental completo', MEDIO_INCOMPLETO: 'Ensino médio incompleto', MEDIO_COMPLETO: 'Ensino médio completo',
  SUPERIOR_INCOMPLETO: 'Ensino superior incompleto', SUPERIOR_COMPLETO: 'Ensino superior completo', POS_GRADUACAO_INCOMPLETA: 'Pós-graduação incompleta',
  POS_GRADUACAO_COMPETA: 'Pós-graduação completa', BRASILEIRA: 'Brasileira', APATRIADA: 'Apátrida',
}

async function apiRequest<T>(path: string, token: string, method = 'GET', payload?: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: { Authorization: `${sessionStorage.getItem('siarre.tokenType') ?? 'Bearer'} ${token}`, ...(payload ? { 'Content-Type': 'application/json' } : {}) },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
  })
  const body = await response.json().catch(() => null) as { message?: string } | T | null
  if (response.status === 401) {
    sessionStorage.removeItem('siarre.accessToken')
    sessionStorage.removeItem('siarre.tokenType')
    sessionStorage.removeItem('siarre.userEmail')
    window.location.assign('/login')
    throw new Error('Sua sessão expirou. Entre novamente.')
  }
  if (!response.ok) {
    const message = body && !Array.isArray(body) && typeof body === 'object' && 'message' in body ? body.message : null
    if (response.status >= 500 && method === 'DELETE') throw new Error('A API não conseguiu excluir este registro. Se houver vínculos ou avaliações associados, eles podem precisar ser removidos antes.')
    throw new Error(message ?? (response.status === 404 ? 'Registro não encontrado.' : response.status === 409 ? 'A operação conflita com um registro existente.' : 'Não foi possível concluir a operação. Confira os dados e tente novamente.'))
  }
  return body as T
}

function formatCpf(value: string | null | undefined) {
  const digits = (value ?? '').replace(/\D/g, '').slice(0, 11)
  if (digits.length > 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`
  if (digits.length > 6) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`
  if (digits.length > 3) return `${digits.slice(0, 3)}.${digits.slice(3)}`
  return digits
}

function displayDate(value: string | null) {
  if (!value) return 'Não informado'
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  return new Intl.DateTimeFormat('pt-BR').format(new Date(year, month - 1, day))
}

function enumLabel(value: string | null) {
  return value ? enumLabels[value] ?? value : 'Não informado'
}

function logout() {
  sessionStorage.removeItem('siarre.accessToken')
  sessionStorage.removeItem('siarre.tokenType')
  sessionStorage.removeItem('siarre.userEmail')
  window.location.assign('/login')
}

export function PeopleDirectory({ kind }: { kind: PersonKind }) {
  const isVictim = kind === 'victim'
  const endpoint = isVictim ? '/victim' : '/aggressor'
  const pageTitle = isVictim ? 'Vítimas' : 'Agressores'
  const activeItem = isVictim ? 'victims' : 'aggressors'
  const token = sessionStorage.getItem('siarre.accessToken')
  const email = sessionStorage.getItem('siarre.userEmail')
  const previewMode = import.meta.env.DEV && new URLSearchParams(window.location.search).get('preview') === '1'
  const [records, setRecords] = useState<PersonRecord[]>([])
  const [page, setPage] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [query, setQuery] = useState('')
  const [searchedVictims, setSearchedVictims] = useState<PersonRecord[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<PersonForm>(BLANK_FORM)
  const [details, setDetails] = useState<PersonRecord | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  useEffect(() => {
    if (!token) {
      if (previewMode) {
        setRecords([])
        setHasNext(false)
        setLoading(false)
        return
      }
      window.location.replace('/login')
      return
    }
    let active = true
    setLoading(true)
    setError('')
    apiRequest<PersonRecord[]>(`${endpoint}/all?page=${page}&size=${PAGE_SIZE}&sort=name,asc`, token)
      .then((items) => {
        if (!active) return
        setRecords(items)
        setHasNext(items.length === PAGE_SIZE)
      })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : 'Não foi possível carregar os registros.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [endpoint, page, previewMode, refreshVersion, token])

  const visibleRecords = useMemo(() => {
    if (isVictim) return searchedVictims ?? records
    const normalized = query.trim().toLocaleLowerCase('pt-BR')
    return normalized ? records.filter((record) => `${record.socialName ?? ''} ${record.name}`.toLocaleLowerCase('pt-BR').includes(normalized)) : records
  }, [isVictim, query, records, searchedVictims])

  function clearForm() {
    setForm(BLANK_FORM)
    setEditingId(null)
    setFormOpen(false)
  }

  function updateField(field: keyof PersonForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (previewMode) {
      setNotice('A prévia não consulta a API. Entre para pesquisar registros reais.')
      return
    }
    if (!isVictim) return
    const digits = query.replace(/\D/g, '')
    if (!digits) {
      setSearchedVictims(null)
      setPage(0)
      setRefreshVersion((version) => version + 1)
      return
    }
    if (digits.length !== 11) {
      setError('Informe um CPF completo com 11 dígitos para consultar.')
      return
    }
    if (!token) return
    setSearching(true)
    try {
      const found = await apiRequest<VictimRecord>(`/victim/search?cpf=${encodeURIComponent(digits)}`, token)
      setSearchedVictims([found])
      setPage(0)
    } catch (cause) {
      setSearchedVictims([])
      setError(cause instanceof Error ? cause.message : 'Não foi possível consultar o CPF.')
    } finally { setSearching(false) }
  }

  function openCreate() {
    setDetails(null)
    setNotice('')
    setError('')
    setForm(BLANK_FORM)
    setEditingId(null)
    setFormOpen(true)
  }

  async function openDetails(recordId: number, edit = false) {
    if (previewMode) return
    if (!token) return
    setError('')
    setNotice('')
    setDetailLoading(true)
    try {
      const record = await apiRequest<PersonRecord>(`${endpoint}/${recordId}`, token)
      if (edit) {
        setForm({
          name: record.name ?? '', socialName: record.socialName ?? '', cpf: isVictim && 'cpf' in record ? formatCpf(record.cpf) : '',
          dateOfBirth: record.dateOfBirth?.slice(0, 10) ?? '', age: !isVictim && 'age' in record && record.age != null ? String(record.age) : '',
          genderIdentity: record.genderIdentity ?? '', sexualOrientation: record.sexualOrientation ?? '', education: record.education ?? '', nationality: record.nationality ?? '',
        })
        setEditingId(recordId)
        setFormOpen(true)
        setDetails(null)
      } else {
        setDetails(record)
        setFormOpen(false)
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível consultar este registro.')
    } finally { setDetailLoading(false) }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (previewMode) {
      setNotice('Esta é uma prévia local. Entre para enviar cadastros à API.')
      return
    }
    if (!token) return
    setSaving(true)
    setError('')
    setNotice('')
    const common = {
      name: form.name.trim(), socialName: form.socialName.trim() || null, dateOfBirth: form.dateOfBirth || null,
      genderIdentity: form.genderIdentity || null, sexualOrientation: form.sexualOrientation || null,
      education: form.education || null, nationality: form.nationality || null,
    }
    const payload = isVictim
      ? { ...common, cpf: form.cpf.replace(/\D/g, '') || null }
      : { ...common, age: form.age ? Number(form.age) : null }
    try {
      await apiRequest(editingId ? `${endpoint}/${editingId}` : endpoint, token, editingId ? 'PUT' : 'POST', payload)
      clearForm()
      setSearchedVictims(null)
      setQuery('')
      setPage(0)
      setNotice(editingId ? 'Registro atualizado.' : 'Cadastro realizado.')
      setRefreshVersion((version) => version + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível salvar este registro.')
    } finally { setSaving(false) }
  }

  async function handleDelete(record: PersonRecord) {
    if (previewMode) {
      setNotice('Esta é uma prévia local. Entre para alterar registros da API.')
      return
    }
    if (!token || !window.confirm(`Excluir o registro #${record.id} de ${record.socialName || record.name}? Essa ação não pode ser desfeita.`)) return
    setDeletingId(record.id)
    setError('')
    setNotice('')
    try {
      await apiRequest<void>(`${endpoint}/${record.id}`, token, 'DELETE')
      setDetails(null)
      setNotice('Registro excluído.')
      setRefreshVersion((version) => version + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível excluir este registro.')
    } finally { setDeletingId(null) }
  }

  const genderOptions = isVictim ? victimGenders : aggressorGenders
  const formTitle = editingId ? `Editar ${isVictim ? 'vítima' : 'agressor'} #${editingId}` : `Cadastrar ${isVictim ? 'vítima' : 'agressor'}`
  const searchPlaceholder = isVictim ? 'CPF da vítima' : 'Nome na página atual'

  return (
    <div className="home-shell">
      <AppSidebar activeItem={activeItem} authenticated={Boolean(token)} onLogout={logout} />
      <div className="home-workspace">
        <header className="home-topbar"><span className="home-topbar-context">SIARRE <span>/</span> Cadastros <span>/</span> {pageTitle}</span><div className="home-account"><span className="home-account-email">{email ?? (previewMode ? 'Pré-visualização local' : 'Conta autenticada')}</span></div></header>
        <main className="home-content people-content">
          <div className="home-page-heading"><div><h1>{pageTitle}</h1><p>{isVictim ? 'Consulte e mantenha os dados cadastrais de vítimas.' : 'Consulte e mantenha os dados cadastrais de agressores.'}</p></div><Button className="people-create-button" onClick={openCreate} size="sm" type="button"><Plus aria-hidden="true" size={16} /> Novo cadastro</Button></div>

          {previewMode && <div className="home-preview-message" role="status"><Eye aria-hidden="true" size={18} /><span>Pré-visualização local sem login. Nenhum registro foi carregado; entre para consultar ou alterar dados reais.</span></div>}
          {error && <p className="people-feedback people-feedback--error" role="alert"><AlertCircle aria-hidden="true" size={17} />{error}</p>}
          {notice && <p className="people-feedback people-feedback--success" role="status">{notice}</p>}

          {formOpen && <section aria-labelledby="people-form-title" className="home-panel people-form-panel">
            <div className="home-panel-heading"><h2 id="people-form-title">{formTitle}</h2><button aria-label="Fechar formulário" className="people-icon-button" onClick={clearForm} type="button"><X aria-hidden="true" size={18} /></button></div>
            <form className="people-form" onSubmit={handleSave}>
              <label className="people-field"><span>Nome completo <b aria-hidden="true">*</b></span><input autoComplete="off" maxLength={100} minLength={3} onChange={(event) => updateField('name', event.target.value)} required value={form.name} /></label>
              <label className="people-field"><span>Nome social <small>Opcional, mínimo de 3 caracteres se informado</small></span><input autoComplete="off" maxLength={100} minLength={form.socialName ? 3 : undefined} onChange={(event) => updateField('socialName', event.target.value)} value={form.socialName} /></label>
              {isVictim
                ? <label className="people-field"><span>CPF <small>Opcional</small></span><input autoComplete="off" inputMode="numeric" maxLength={14} onChange={(event) => updateField('cpf', formatCpf(event.target.value))} placeholder="000.000.000-00" value={form.cpf} /></label>
                : <label className="people-field"><span>Idade <small>Opcional</small></span><input inputMode="numeric" min={0} onChange={(event) => updateField('age', event.target.value.replace(/\D/g, '').slice(0, 3))} type="number" value={form.age} />
                  </label>}
              <label className="people-field"><span>Data de nascimento {isVictim && <b aria-hidden="true">*</b>} {!isVictim && <small>Opcional</small>}</span><input max={new Date().toISOString().slice(0, 10)} onChange={(event) => updateField('dateOfBirth', event.target.value)} required={isVictim} type="date" value={form.dateOfBirth} /></label>
              <SelectField label="Identidade de gênero" value={form.genderIdentity} options={genderOptions} onChange={(value) => updateField('genderIdentity', value)} />
              <SelectField label="Orientação sexual" value={form.sexualOrientation} options={orientations} onChange={(value) => updateField('sexualOrientation', value)} />
              <SelectField label="Escolaridade" value={form.education} options={educationLevels} onChange={(value) => updateField('education', value)} />
              <SelectField label="Nacionalidade" value={form.nationality} options={nationalities} onChange={(value) => updateField('nationality', value)} />
              <p className="people-form-note">{previewMode ? 'Os dados deste formulário não serão enviados na prévia.' : <><b>*</b> Campos obrigatórios conforme a API. Os demais dados são enviados apenas quando informados.</>}</p>
              <div className="people-form-actions"><Button className="people-submit-button" disabled={saving || previewMode} type="submit">{previewMode ? 'Prévia somente leitura' : saving ? 'Salvando…' : editingId ? 'Salvar alterações' : 'Cadastrar'}</Button><Button className="people-cancel-button" disabled={saving} onClick={clearForm} type="button" variant="outline">Cancelar</Button></div>
            </form>
          </section>}

          {details && <section aria-labelledby="people-detail-title" className="home-panel people-detail-panel">
            <div className="home-panel-heading"><h2 id="people-detail-title">Consulta do registro #{details.id}</h2><button aria-label="Fechar detalhes" className="people-icon-button" onClick={() => setDetails(null)} type="button"><X aria-hidden="true" size={18} /></button></div>
            <dl className="people-details-grid">
              <Detail label="Nome" value={details.name} /><Detail label="Nome social" value={details.socialName || 'Não informado'} />
              {isVictim && 'cpf' in details && <Detail label="CPF" value={details.cpf ? formatCpf(details.cpf) : 'Não informado'} />}
              <Detail label="Data de nascimento" value={displayDate(details.dateOfBirth)} />
              {!isVictim && 'age' in details && <Detail label="Idade" value={details.age == null ? 'Não informada' : `${details.age} anos`} />}
              <Detail label="Identidade de gênero" value={enumLabel(details.genderIdentity)} /><Detail label="Orientação sexual" value={enumLabel(details.sexualOrientation)} />
              <Detail label="Escolaridade" value={enumLabel(details.education)} /><Detail label="Nacionalidade" value={enumLabel(details.nationality)} />
            </dl>
            <div className="people-detail-actions"><Button className="people-cancel-button" onClick={() => openDetails(details.id, true)} size="sm" type="button"><Pencil aria-hidden="true" size={15} /> Editar</Button><Button className="people-delete-button" disabled={deletingId === details.id} onClick={() => handleDelete(details)} size="sm" type="button"><Trash2 aria-hidden="true" size={15} /> Excluir</Button></div>
          </section>}

          <section aria-labelledby="people-list-title" className="home-panel people-list-panel">
            <div className="home-panel-heading"><h2 id="people-list-title">Registros</h2><span className="home-panel-meta">{searchedVictims ? 'Resultado por CPF' : `Página ${page + 1} · até ${PAGE_SIZE}`}</span></div>
            <form className="people-search" onSubmit={handleSearch}>
              <label className="people-search-field"><Search aria-hidden="true" size={17} /><span className="sr-only">{isVictim ? 'Consultar vítima pelo CPF' : 'Filtrar agressores pelo nome na página atual'}</span><input inputMode={isVictim ? 'numeric' : undefined} maxLength={isVictim ? 14 : undefined} onChange={(event) => { setQuery(isVictim ? formatCpf(event.target.value) : event.target.value); if (isVictim) setSearchedVictims(null) }} placeholder={searchPlaceholder} value={query} /></label>
              <Button className="people-search-button" disabled={searching || previewMode} size="sm" type="submit">{previewMode ? 'Prévia' : searching ? 'Consultando…' : isVictim ? 'Consultar CPF' : 'Filtrar'}</Button>
              {isVictim && searchedVictims && <button className="people-clear-search" onClick={() => { setQuery(''); setSearchedVictims(null); setPage(0); setRefreshVersion((version) => version + 1) }} type="button">Limpar consulta</button>}
            </form>
            {!isVictim && <p className="people-search-note">A API não oferece busca por nome; o filtro considera os registros carregados nesta página.</p>}
            {loading || detailLoading ? <p className="home-state" role="status">{detailLoading ? 'Consultando registro…' : 'Carregando registros…'}</p> : visibleRecords.length === 0
              ? <p className="home-state">{previewMode ? 'Sem dados nesta prévia. Entre para carregar registros da API.' : searchedVictims ? 'Nenhuma vítima encontrada com esse CPF.' : query && !isVictim ? 'Nenhum nome corresponde ao filtro nesta página.' : page > 0 ? 'Não há registros nesta página.' : `Ainda não há ${isVictim ? 'vítimas' : 'agressores'} cadastrados.`}</p>
              : <div className="home-table-wrap"><table className="home-table people-table"><thead><tr><th>Nome</th><th>{isVictim ? 'CPF' : 'Identificação'}</th><th>Data de nascimento</th><th>Ações</th></tr></thead><tbody>
                {visibleRecords.map((record) => <tr key={record.id}><td><strong>{record.socialName || record.name}</strong><small>{record.socialName ? record.name : `Registro #${record.id}`}</small></td><td>{isVictim && 'cpf' in record ? (record.cpf ? formatCpf(record.cpf) : 'Não informado') : `Registro #${record.id}`}</td><td>{displayDate(record.dateOfBirth)}</td><td><div className="people-row-actions"><button aria-label={`Consultar ${record.name}`} className="people-icon-button" disabled={detailLoading} onClick={() => openDetails(record.id)} title="Consultar" type="button"><Eye aria-hidden="true" size={16} /></button><button aria-label={`Editar ${record.name}`} className="people-icon-button" disabled={detailLoading} onClick={() => openDetails(record.id, true)} title="Editar" type="button"><Pencil aria-hidden="true" size={16} /></button><button aria-label={`Excluir ${record.name}`} className="people-icon-button people-icon-button--danger" disabled={deletingId === record.id} onClick={() => handleDelete(record)} title="Excluir" type="button"><Trash2 aria-hidden="true" size={16} /></button></div></td></tr>)}
              </tbody></table></div>}
            <div className="people-pagination"><Button className="people-page-button" disabled={previewMode || page === 0 || Boolean(searchedVictims) || loading} onClick={() => setPage((value) => Math.max(0, value - 1))} size="sm" type="button" variant="outline"><ArrowLeft aria-hidden="true" size={15} /> Anterior</Button><span>{previewMode ? 'Pré-visualização' : searchedVictims ? 'Consulta por CPF' : `Página ${page + 1}`}</span><Button className="people-page-button" disabled={previewMode || !hasNext || Boolean(searchedVictims) || loading} onClick={() => setPage((value) => value + 1)} size="sm" type="button" variant="outline">Próxima <ArrowRight aria-hidden="true" size={15} /></Button></div>
            <p className="people-api-note">{previewMode ? 'Os cadastros, consultas, alterações e exclusões exigem login.' : 'Os registros são carregados diretamente da API. Ela retorna até 10 itens por página e não informa o total geral.'}</p>
          </section>
        </main>
        <footer className="home-footer"><span>SIARRE · Secretaria da Mulher · Sirinhaém, Pernambuco</span><span>Projeto acadêmico em desenvolvimento</span></footer>
      </div>
    </div>
  )
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
    return <div className="people-field">
      <span>{label} <small>Opcional</small></span>
      <Select.Root value={value || null} onValueChange={(nextValue) => onChange(nextValue === '__empty' || nextValue == null ? '' : String(nextValue))}>
        <Select.Trigger className="people-select-trigger" aria-label={label}>
          <Select.Value>{(selected: string | null) => selected ? enumLabel(selected) : 'Não informado'}</Select.Value>
          <Select.Icon className="people-select-chevron" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner className="people-select-positioner" sideOffset={5}>
            <Select.Popup className="people-select-popup">
              <Select.List className="people-select-list">
                <Select.Item className="people-select-item" value="__empty"><Select.ItemText>Não informado</Select.ItemText><Select.ItemIndicator className="people-select-indicator">✓</Select.ItemIndicator></Select.Item>
                {options.map((option) => <Select.Item className="people-select-item" key={option} value={option}><Select.ItemText>{enumLabel(option)}</Select.ItemText><Select.ItemIndicator className="people-select-indicator">✓</Select.ItemIndicator></Select.Item>)}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>
}

export function VitimasPage() { return <PeopleDirectory kind="victim" /> }
export function AgressoresPage() { return <PeopleDirectory kind="aggressor" /> }
