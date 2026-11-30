import { useState, type FormEvent } from 'react'
import { ArrowRight, ArrowUpRight, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Brand } from '@/components/Brand'
import { API_BASE_URL } from '@/lib/api'
import '../../App.css'
type AuthMode = 'login' | 'cadastro'

function getPasswordStrength(value: string) {
  if (!value) return null

  const score = 1
    + Number(value.length >= 8)
    + Number(value.length >= 12)
    + Number(/[a-z]/.test(value) && /[A-Z]/.test(value))
    + Number(/\d/.test(value))
    + Number(/[^a-zA-Z0-9]/.test(value))
  const level = score <= 1 ? 1 : score <= 2 ? 2 : score <= 4 ? 3 : 4
  const levels = [
    { label: 'Senha fraca', hint: 'Experimente combinar letras, números e símbolos.' },
    { label: 'Senha razoável', hint: 'Mais variedade de caracteres pode reforçá-la.' },
    { label: 'Senha boa', hint: 'Uma boa combinação; mais variedade pode reforçá-la.' },
    { label: 'Senha forte', hint: 'Boa combinação de tamanho e variedade.' },
  ]

  return { level, ...levels[level - 1] }
}

async function readApiMessage(response: Response) {
  const body = await response.json().catch(() => null) as { message?: string } | null
  return body?.message
}

export function AuthPage({ mode }: { mode: AuthMode }) {
  const isRegister = mode === 'cadastro'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const passwordStrength = isRegister ? getPasswordStrength(password) : null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (isRegister && password !== confirmPassword) {
      setError('As senhas não conferem. Revise os campos e tente novamente.')
      return
    }

    setBusy(true)
    try {
      const response = await fetch(`${API_BASE_URL}/auth/${isRegister ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const message = await readApiMessage(response)
        throw new Error(message ?? (response.status === 409
          ? 'Este e-mail já está cadastrado.'
          : 'Não foi possível concluir. Confira os dados e tente novamente.'))
      }

      if (isRegister) {
        setSuccess('Cadastro realizado. Agora entre com seu e-mail e senha.')
      } else {
        const result = await response.json() as { accessToken: string; tokenType: string; expiresIn: number }
        sessionStorage.setItem('siarre.accessToken', result.accessToken)
        sessionStorage.setItem('siarre.tokenType', result.tokenType)
        sessionStorage.setItem('siarre.userEmail', email)
        window.location.assign('/home')
      }
    } catch (cause) {
      setError(cause instanceof Error && cause.message !== 'Failed to fetch'
        ? cause.message
        : 'Não foi possível conectar à API. Confira se o backend está iniciado e tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <header className="auth-header">
        <div className="auth-header-inner"><Brand href="/" />
          <a className="auth-back" href="/">Voltar à apresentação <ArrowUpRight aria-hidden="true" size={16} /></a>
        </div>
      </header>
      <main className="auth-main">
        <section aria-label="Acesso ao SIARRE" className="auth-poster">
          <span aria-hidden="true" className="auth-cutout auth-cutout--teal" />
          <span aria-hidden="true" className="auth-cutout auth-cutout--pink" />
          <div className="auth-poster-content">
            <p>SIARRE · SIRINHAÉM</p>
            <h1 aria-label="Acesso em rede" className="auth-poster-title">
              <span aria-hidden="true">ACESSO</span>
              <span aria-hidden="true" className="auth-poster-title-line">
                <span className="auth-poster-word-small">EM</span>
                <span className="letter-block letter-block--white">R</span>
                <span className="letter-block letter-block--teal">E</span>
                <span className="letter-block letter-block--pink">D</span>
                <span className="letter-block letter-block--white">E</span>
              </span>
            </h1>
            <span className="auth-poster-band">SECRETARIA DA MULHER</span>
            <div className="auth-poster-note"><ShieldCheck aria-hidden="true" size={18} /> Acesso com e-mail e senha</div>
          </div>
        </section>

        <section className="auth-form-panel">
          <div className="auth-form-wrap">
            <h2>{isRegister ? 'Criar acesso' : 'Entrar no SIARRE'}</h2>
            <p className="auth-intro">{isRegister
              ? 'Informe seu e-mail e crie uma senha para cadastrar sua conta.'
              : 'Use o e-mail e a senha vinculados à sua conta.'}</p>

            {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}
            {success && <p className="auth-message auth-message--success" role="status">{success}</p>}

            <form className="auth-form" onSubmit={handleSubmit}>
              <label htmlFor="auth-email">E-mail</label>
              <input autoComplete="email" id="auth-email" name="email" onChange={(event) => setEmail(event.target.value)} placeholder="nome@instituicao.gov.br" required type="email" value={email} />

              <label htmlFor="auth-password">Senha</label>
              <div className="password-field">
                <input aria-describedby={passwordStrength ? 'password-strength-copy' : undefined} autoComplete={isRegister ? 'new-password' : 'current-password'} id="auth-password" minLength={1} name="password" onChange={(event) => setPassword(event.target.value)} placeholder="Digite sua senha" required type={passwordVisible ? 'text' : 'password'} value={password} />
                <button aria-label={passwordVisible ? 'Ocultar senha' : 'Mostrar senha'} className="password-toggle" onClick={() => setPasswordVisible((shown) => !shown)} type="button">
                  {passwordVisible ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
                </button>
              </div>
              {passwordStrength && <div className="password-strength">
                <div aria-label="Força estimada da senha" aria-valuemax={4} aria-valuemin={1} aria-valuenow={passwordStrength.level} aria-valuetext={passwordStrength.label} className={`password-strength-meter password-strength-meter--${passwordStrength.level}`} role="meter">
                  {[1, 2, 3, 4].map((step) => <span aria-hidden="true" className="password-strength-step" key={step} />)}
                </div>
                <p id="password-strength-copy"><strong>{passwordStrength.label}</strong> · {passwordStrength.hint}</p>
              </div>}

              {isRegister && <>
                <label htmlFor="auth-confirm-password">Confirmar senha</label>
                <input autoComplete="new-password" id="auth-confirm-password" name="confirmPassword" onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Digite a senha novamente" required type={passwordVisible ? 'text' : 'password'} value={confirmPassword} />
              </>}

              <Button className="auth-submit" disabled={busy} size="lg" type="submit">
                {busy ? 'Aguarde…' : isRegister ? 'Cadastrar' : 'Entrar'} <ArrowRight aria-hidden="true" />
              </Button>
            </form>

            <p className="auth-switch">{isRegister ? 'Já tem acesso?' : 'Ainda não tem cadastro?'}{' '}
              <a href={isRegister ? '/login' : '/cadastro'}>{isRegister ? 'Entrar' : 'Criar cadastro'}</a>
            </p>
          </div>
        </section>
      </main>
      <footer className="auth-footer"><span>SIARRE · Secretaria da Mulher · Sirinhaém, Pernambuco</span><span>Projeto acadêmico em desenvolvimento</span></footer>
    </div>
  )
}


