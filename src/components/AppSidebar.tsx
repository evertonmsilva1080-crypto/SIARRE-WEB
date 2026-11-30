import { useEffect, useState } from 'react'
import { Activity, ClipboardList, FileCheck2, LogOut, Menu, Network, UserRound, UsersRound, X, type LucideIcon } from 'lucide-react'
import { Brand } from '@/components/Brand'

type SidebarItemId = 'overview' | 'assessments' | 'victims' | 'aggressors' | 'relationships' | 'questions'

const items: { id: SidebarItemId; label: string; href: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Visão geral', href: '/home#visao-geral', icon: Activity },
  { id: 'assessments', label: 'Avaliações FONAR', href: '/home#avaliacoes', icon: FileCheck2 },
  { id: 'victims', label: 'Vítimas', href: '/vitimas', icon: UserRound },
  { id: 'aggressors', label: 'Agressores', href: '/agressores', icon: UsersRound },
  { id: 'relationships', label: 'Vínculos', href: '/home#vinculos', icon: Network },
  { id: 'questions', label: 'Perguntas FONAR', href: '/perguntas', icon: ClipboardList },
]

export function AppSidebar({ activeItem, authenticated, onLogout }: { activeItem: SidebarItemId; authenticated: boolean; onLogout: () => void }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileViewport, setMobileViewport] = useState(() => window.matchMedia('(max-width: 760px)').matches)

  useEffect(() => {
    const viewport = window.matchMedia('(max-width: 760px)')
    const updateViewport = () => {
      setMobileViewport(viewport.matches)
      setMobileOpen(false)
    }
    viewport.addEventListener('change', updateViewport)
    return () => viewport.removeEventListener('change', updateViewport)
  }, [])

  function toggleSidebar() {
    if (mobileViewport) setMobileOpen((open) => !open)
    else setCollapsed((value) => !value)
  }

  return (
    <aside className={`home-sidebar${collapsed && !mobileViewport ? ' home-sidebar--collapsed' : ''}`}>
      <div className="home-sidebar-head">
        <div className="home-sidebar-brand"><Brand interactive={false} logoSrc="/assets/siarre-logo-branca.png" /></div>
        <button aria-controls="home-navigation" aria-expanded={mobileViewport ? mobileOpen : !collapsed} aria-label={mobileViewport ? (mobileOpen ? 'Fechar menu' : 'Abrir menu') : (collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral')} className="home-sidebar-toggle" onClick={toggleSidebar} title={mobileViewport ? (mobileOpen ? 'Fechar menu' : 'Abrir menu') : (collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral')} type="button">
          {mobileViewport && mobileOpen ? <X aria-hidden="true" size={19} /> : <Menu aria-hidden="true" size={19} />}
        </button>
      </div>
      <p className="home-nav-label">ÁREA DE ATENDIMENTO</p>
      <nav aria-label="Seções do SIARRE" className={`home-navigation${mobileOpen && mobileViewport ? ' home-navigation--mobile-open' : ''}`} id="home-navigation">
        {items.map(({ id, label, href, icon: Icon }) => <a aria-current={activeItem === id ? 'page' : undefined} aria-label={label} className={activeItem === id ? 'home-nav-active' : undefined} href={href} key={id} title={collapsed ? label : undefined}>
          <Icon aria-hidden="true" size={16} /><span className="home-nav-text">{label}</span>
        </a>)}
      </nav>
      <div className="home-sidebar-bottom">
        <div className="home-sidebar-logo"><img alt="" src="/assets/siarre-logo-transparent.png" /><span>Secretaria da Mulher<br />Sirinhaém · PE</span></div>
        {authenticated && <button className="home-logout home-logout--side" onClick={onLogout} type="button"><LogOut aria-hidden="true" size={15} /> Sair</button>}
      </div>
    </aside>
  )
}
