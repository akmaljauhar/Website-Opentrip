/**
 * Login (/admin/login) — email and password sign-in for admins, with a
 * plain-language error when it fails.
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Link } from 'react-router-dom'
import Logo from '../../components/layout/Logo'
import LoginArt from '../../components/admin/LoginArt'
import { admin } from '../../content/admin'
import { errorMessage } from '../../lib/errors'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/admin')
    } catch (err: unknown) {
      const msg = errorMessage(err)
      setError(/invalid|credentials/i.test(msg) ? admin.login.wrong : admin.login.failed)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <div className="lg:w-[45%] bg-primary relative flex flex-col items-center justify-start px-8 pt-[28vh] pb-10 lg:px-14 lg:pt-[30vh] lg:pb-12 overflow-hidden">
        <LoginArt />

        <div className="hidden lg:block max-w-sm self-start w-full relative z-10">
          <div className="w-10 h-px bg-accent mb-6" />
          <p className="text-white/80 text-lg leading-relaxed">{admin.login.tagline}</p>
        </div>
        <p className="hidden lg:block absolute bottom-12 z-10 text-white/70 text-xs tracking-wide">
          &copy; {new Date().getFullYear()} Citravel
        </p>
      </div>

      <div className="flex-1 relative flex items-center justify-center bg-surface px-6 py-8 lg:px-16 lg:py-10">
        <div className="absolute top-8 right-6 lg:top-10 lg:right-16">
          <Logo className="h-11 w-auto" />
        </div>
        <div className="w-full max-w-sm">
          <h1 className="mb-8 text-2xl font-extrabold tracking-tight text-ink">{admin.login.title}</h1>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div
                role="alert"
                className="bg-alert-bg border-l-2 border-accent-dark text-accent-deep text-sm px-4 py-3"
              >
                {error}
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-[13px] font-semibold text-ink mb-1.5">
                {admin.login.email}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-0 py-2.5 bg-transparent border-0 border-b border-muted/50 text-ink text-[15px] focus:outline-none focus:border-primary transition-colors"
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-[13px] font-semibold text-ink mb-1.5">
                {admin.login.password}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-0 py-2.5 bg-transparent border-0 border-b border-muted/50 text-ink text-[15px] focus:outline-none focus:border-primary transition-colors"
                autoComplete="current-password"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-12 rounded-xl bg-primary text-white font-bold text-[15px] hover:bg-primary-dark transition-colors disabled:opacity-50 mt-2"
            >
              {loading ? admin.login.submitting : admin.login.submit}
            </button>
          </form>
          <Link to="/" className="mt-6 inline-block text-sm font-semibold text-primary hover:underline">
            ← {admin.login.back}
          </Link>
        </div>
      </div>
    </div>
  )
}
