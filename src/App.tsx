import { CadastroPage } from './pages/cadastro/CadastroPage'
import { LandingPage } from './pages/landing/LandingPage'
import { LoginPage } from './pages/login/LoginPage'
import { HomePage } from './pages/home/HomePage'
import { VitimasPage } from './pages/vitimas/VitimasPage'
import { AgressoresPage } from './pages/agressores/AgressoresPage'
import { PerguntasPage } from './pages/perguntas/PerguntasPage'

function App() {
  const path = window.location.pathname.replace(/\/$/, '')
  if (path === '/login') return <LoginPage />
  if (path === '/cadastro') return <CadastroPage />
  if (path === '/home') return <HomePage />
  if (path === '/vitimas') return <VitimasPage />
  if (path === '/agressores') return <AgressoresPage />
  if (path === '/perguntas') return <PerguntasPage />
  if (path === '/preview/perguntas') return <PerguntasPage />
  return <LandingPage />
}

export default App
