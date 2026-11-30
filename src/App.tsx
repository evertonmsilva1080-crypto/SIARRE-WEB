import { CadastroPage } from './pages/cadastro/CadastroPage'
import { LandingPage } from './pages/landing/LandingPage'
import { LoginPage } from './pages/login/LoginPage'
import { HomePage } from './pages/home/HomePage'
import { VitimasPage } from './pages/vitimas/VitimasPage'
import { AgressoresPage } from './pages/agressores/AgressoresPage'
import { PerguntasPage } from './pages/perguntas/PerguntasPage'
import { AvaliacaoPage } from './pages/avaliacoes/AvaliacaoPage'
import { VinculosPage } from './pages/vinculos/VinculosPage'

function App() {
  const path = window.location.pathname.replace(/\/$/, '')
  if (path === '/login') return <LoginPage />
  if (path === '/cadastro') return <CadastroPage />
  if (path === '/home') return <HomePage />
  if (path === '/vitimas') return <VitimasPage />
  if (path === '/agressores') return <AgressoresPage />
  if (path === '/perguntas') return <PerguntasPage />
  if (path === '/preview/perguntas') return <PerguntasPage />
  if (path === '/avaliacoes/nova') return <AvaliacaoPage />
  if (path === '/vinculos') return <VinculosPage />
  return <LandingPage />
}

export default App
