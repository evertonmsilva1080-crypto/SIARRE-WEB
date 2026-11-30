import { useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ClipboardList,
  FileCheck2,
  HeartHandshake,
  Menu,
  Network,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Brand } from '@/components/Brand'
import '../../App.css'

const flow = [
  { number: '01', title: 'Cadastro', text: 'Registros organizados de vítimas e agressores.', status: 'Implementado no backend', tone: 'violet', icon: ClipboardList },
  { number: '02', title: 'Vínculo', text: 'A relação entre as pessoas faz parte do contexto da avaliação.', status: 'Implementado no backend', tone: 'teal', icon: Network },
  { number: '03', title: 'Avaliação FONAR', text: 'Perguntas, opções e respostas estruturam a avaliação de risco.', status: 'Em desenvolvimento', tone: 'magenta', icon: FileCheck2 },
  { number: '04', title: 'Validação profissional', text: 'O sistema já prevê risco validado e profissional responsável; o fluxo ainda está em evolução.', status: 'Em evolução', tone: 'ink', icon: ShieldCheck },
]

const capabilities = [
  { title: 'Registros de pessoas', detail: 'Cadastro, consulta e atualização de vítimas e agressores, com validações básicas.', label: 'Cadastros' },
  { title: 'Vínculos entre as partes', detail: 'Registro da relação entre vítima e agressor, com seus tipos de vínculo.', label: 'Contexto' },
  { title: 'Questionário e avaliação', detail: 'Estrutura dinâmica para questões, opções, respostas e avaliações FONAR.', label: 'FONAR' },
  { title: 'Acesso autenticado', detail: 'Login com autenticação JWT para as rotas protegidas da API.', label: 'Acesso' },
]

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <div className="header-inner">
        <Brand />
        <button aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} aria-controls="site-navigation" className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} type="button">
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav aria-label="Navegação principal" className={cn('site-navigation', menuOpen && 'site-navigation--open')} id="site-navigation">
          <a href="#siarre" onClick={closeMenu}>O SIARRE</a>
          <a href="#fluxo" onClick={closeMenu}>Como funciona</a>
          <a href="#fonar" onClick={closeMenu}>FONAR</a>
          <a className="nav-login" href="/login" onClick={closeMenu}>Entrar</a>
          <Button className="nav-cta" nativeButton={false} render={<a href="/cadastro" onClick={closeMenu} />} size="sm">Cadastrar <ArrowUpRight aria-hidden="true" /></Button>
        </nav>
      </div>
    </header>
  )
}

function PosterHero() {
  return (
    <section aria-labelledby="hero-title" className="poster-hero" id="inicio">
      <span aria-hidden="true" className="cutout cutout--teal" />
      <span aria-hidden="true" className="cutout cutout--pink" />
      <span aria-hidden="true" className="cutout cutout--white" />
      <span aria-hidden="true" className="cutout-label">INFORMAÇÃO · CUIDADO · REDE</span>
      <div className="hero-inner">
        <div className="hero-copy" id="conteudo">
          <p className="hero-kicker"><HeartHandshake aria-hidden="true" size={16} /> Secretaria da Mulher · Sirinhaém</p>
          <h1 aria-label="Cuidado em rede começa com informação" className="hero-title" id="hero-title">
            <span aria-hidden="true" className="hero-title-line">CUIDADO</span>
            <span aria-hidden="true" className="hero-title-line hero-title-line--color"><span className="hero-word-small">EM</span><span className="letter-block letter-block--white">R</span><span className="letter-block letter-block--teal">E</span><span className="letter-block letter-block--pink">D</span><span className="letter-block letter-block--white">E</span></span>
            <span aria-hidden="true" className="hero-ribbon">COMEÇA COM INFORMAÇÃO</span>
          </h1>
          <p className="hero-description">Um sistema em desenvolvimento para organizar registros e avaliações de risco, apoiando o trabalho da rede de atendimento.</p>
          <Button className="hero-link" nativeButton={false} render={<a href="#fluxo" />} size="lg">Conheça o fluxo <ArrowDown aria-hidden="true" /></Button>
        </div>
        <aside aria-label="Resumo do SIARRE" className="hero-ticket">
          <div className="ticket-topline"><span>SIARRE</span><span className="ticket-status"><i /> EM DESENVOLVIMENTO</span></div>
          <h2>Informação conectada para apoiar a avaliação profissional.</h2>
          <div className="ticket-route" aria-label="Cadastro, vínculo e avaliação FONAR"><span>CADASTRO</span><b aria-hidden="true" /><span>VÍNCULO</span><b aria-hidden="true" /><span>FONAR</span></div>
          <a className="ticket-action" href="#fluxo">Conheça o fluxo <ArrowRight aria-hidden="true" size={17} /></a>
          <span aria-hidden="true" className="ticket-notch ticket-notch--left" /><span aria-hidden="true" className="ticket-notch ticket-notch--right" />
        </aside>
      </div>
      <div className="hero-baseline"><span>Um projeto acadêmico em desenvolvimento</span><span>Sirinhaém · Pernambuco</span></div>
    </section>
  )
}

function Marquee() {
  return <div aria-hidden="true" className="marquee-band"><div className="marquee-track">{[0, 1].map((copy) => <span aria-hidden={copy === 1} className="marquee-copy" key={copy}><span>CADASTRO</span><i /><span>VÍNCULO</span><i /><span>AVALIAÇÃO FONAR</span><i /><span>INFORMAÇÃO EM REDE</span><i /></span>)}</div></div>
}

function Intro() {
  return (
    <section className="intro-section section-wrap" id="siarre">
      <div className="intro-mark" aria-hidden="true"><img src="/assets/siarre-logo.png" alt="" /></div>
      <div className="intro-content"><p className="section-eyebrow">Uma proposta integrada</p><h2>Organizar informação também é parte do cuidado.</h2>
        <p className="intro-body">O SIARRE foi pensado para apoiar profissionais da rede no cadastro de vítimas e agressores, no registro de vínculos e na aplicação de avaliações FONAR.</p>
        <p className="intro-note"><span /> A plataforma está em desenvolvimento. Esta página descreve o que já existe e o que ainda está em evolução.</p>
      </div>
    </section>
  )
}

function FlowSection() {
  return <section className="flow-section" id="fluxo"><div className="section-wrap">
    <div className="section-heading"><div><p className="section-eyebrow">Do registro à avaliação</p><h2>Um fluxo que conecta informações.</h2></div><p className="section-aside">A estrutura atual reúne etapas centrais e continua evoluindo com a validação profissional e os próximos módulos.</p></div>
    <div className="flow-rail">{flow.map(({ number, title, text, status, tone, icon: Icon }, index) => <article className={cn('flow-step', `flow-step--${tone}`)} key={number}>
      <div className="flow-step-top"><span className="flow-number">{number}</span><span className="flow-icon"><Icon aria-hidden="true" size={20} strokeWidth={1.8} /></span>{index < flow.length - 1 && <span aria-hidden="true" className="flow-connector" />}</div>
      <h3>{title}</h3><p>{text}</p><span className="flow-status"><Check aria-hidden="true" size={13} /> {status}</span>
    </article>)}</div>
  </div></section>
}

function FonarSection() {
  return <section className="fonar-section" id="fonar"><div aria-hidden="true" className="fonar-shape fonar-shape--one" /><div aria-hidden="true" className="fonar-shape fonar-shape--two" />
    <div className="fonar-inner section-wrap"><div className="fonar-copy"><p className="section-eyebrow">Avaliação estruturada</p><h2>FONAR: perguntas e respostas em uma estrutura flexível.</h2>
      <p>O backend já modela perguntas, opções e respostas de forma dinâmica, ligadas a uma avaliação e às pessoas envolvidas.</p><a className="text-link" href="#disponivel">Veja o que já está implementado <ArrowUpRight aria-hidden="true" size={17} /></a>
    </div><div className="fonar-sheet" aria-label="Exemplo ilustrativo da estrutura FONAR"><div className="sheet-heading"><span>FONAR</span><span>ESTRUTURA DO SISTEMA</span></div>
      <div className="sheet-question"><b>01</b><span>Pergunta cadastrada</span><i><Check aria-hidden="true" size={14} /></i></div><div className="sheet-answer"><span className="answer-dot" /> Opção de resposta</div><div className="sheet-answer"><span className="answer-dot answer-dot--filled" /> Opção associada à pergunta</div>
      <div className="sheet-score"><span>AVALIAÇÃO</span><span className="score-mark">Risco sugerido</span></div><p className="sheet-note">Representação da estrutura de dados, não de uma avaliação real.</p><span aria-hidden="true" className="sheet-edge" />
    </div></div>
  </section>
}

function AvailableSection() {
  return <section className="available-section section-wrap" id="disponivel"><div className="available-heading"><p className="section-eyebrow">Estado atual do projeto</p><h2>O que já está implementado no backend.</h2><p>O núcleo de cadastro, vínculo e avaliação já tem endpoints e persistência. A interface web ainda está começando.</p></div>
    <div className="capability-list">{capabilities.map(({ title, detail, label }, index) => <article className="capability-row" key={title}><span className="capability-index">0{index + 1}</span><div className="capability-main"><span>{label}</span><h3>{title}</h3></div><p>{detail}</p><ArrowUpRight aria-hidden="true" className="capability-arrow" size={19} /></article>)}</div>
    <p className="score-note"><ShieldCheck aria-hidden="true" size={18} /> Os pesos e limites de risco são experimentais no projeto acadêmico e não devem ser apresentados como metodologia oficial do FONAR.</p>
  </section>
}

function RoadmapSection() {
  return <section className="roadmap-section"><div className="section-wrap roadmap-inner"><div className="roadmap-heading"><p className="section-eyebrow">Próximas etapas do projeto</p><h2>Uma base que ainda vai crescer.</h2><p>Os módulos abaixo fazem parte da visão futura e ainda não estão disponíveis como serviços operacionais do SIARRE.</p></div>
    <div className="roadmap-strip"><span><i /> Dispositivo e licença</span><span><i /> Acionamento de emergência</span><span><i /> Localização e ocorrência</span><span><i /> Acompanhamento em tempo real</span></div>
  </div></section>
}

function Footer() {
  return <footer className="site-footer"><div className="section-wrap footer-main"><div className="footer-brand"><Brand /><p>Informação organizada para apoiar o trabalho da rede de atendimento.</p></div><a className="footer-top" href="#inicio">Voltar ao início <ArrowUpRight aria-hidden="true" size={17} /></a></div>
    <div className="section-wrap footer-meta"><span>Secretaria da Mulher · Sirinhaém, Pernambuco</span><span>SIARRE · Projeto acadêmico em desenvolvimento</span></div>
  </footer>
}

export function LandingPage() {
  return <><Header /><main><PosterHero /><Marquee /><Intro /><FlowSection /><FonarSection /><AvailableSection /><RoadmapSection /></main><Footer /></>
}
