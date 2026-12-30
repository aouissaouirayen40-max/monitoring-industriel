import { useState } from 'react'

export default function Login() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  const handleLogin = async () => {
    setLoading(true)
    setError('')

    try {
      const res = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, mot_de_passe: password })
      })

      const data = await res.json()

      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user))
        window.location.href = '/dashboard'
      } else {
        setError('Email ou mot de passe incorrect')
      }
    } catch {
      setError('Serveur hors ligne — réessayez plus tard')
    }

    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#F0F2F5',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '400px',
        background: '#fff',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 2px 24px rgba(0,0,0,0.08)'
      }}>

        {/* Header */}
        <div style={{
          background: '#0D2D5E',
          padding: '2.5rem 2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div style={{
            width: '44px', height: '44px',
            background: 'rgba(255,255,255,0.15)',
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <i className="ti ti-activity" style={{ fontSize: '22px', color: '#fff' }} />
          </div>
          <span style={{ fontSize: '17px', fontWeight: 500, color: '#fff' }}>
            IndustrialMonitor
          </span>
        </div>

        {/* Body */}
        <div style={{ padding: '2rem' }}>

          {/* Email */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{
              display: 'block', fontSize: '11px', fontWeight: 600,
              color: '#555', marginBottom: '6px', letterSpacing: '.03em'
            }}>
              ADRESSE EMAIL
            </label>
            <div style={{ position: 'relative' }}>
              <i className="ti ti-mail" style={{
                position: 'absolute', left: '12px', top: '50%',
                transform: 'translateY(-50%)', color: '#bbb', fontSize: '16px'
              }} />
              <input
                type="email"
                placeholder="ahmed@usine.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px 10px 38px',
                  border: '1px solid #e2e6ea', borderRadius: '8px',
                  background: '#FAFBFC', color: '#1a1a2e',
                  fontSize: '13px', boxSizing: 'border-box' as const, outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{
              display: 'block', fontSize: '11px', fontWeight: 600,
              color: '#555', marginBottom: '6px', letterSpacing: '.03em'
            }}>
              MOT DE PASSE
            </label>
            <div style={{ position: 'relative' }}>
              <i className="ti ti-lock" style={{
                position: 'absolute', left: '12px', top: '50%',
                transform: 'translateY(-50%)', color: '#bbb', fontSize: '16px'
              }} />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px 10px 38px',
                  border: '1px solid #e2e6ea', borderRadius: '8px',
                  background: '#FAFBFC', color: '#1a1a2e',
                  fontSize: '13px', boxSizing: 'border-box' as const, outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Remember + Forgot */}
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', marginBottom: '1.5rem'
          }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#777' }}>
              <input
                type="checkbox"
                checked={remember}
                onChange={e => setRemember(e.target.checked)}
                style={{ accentColor: '#1B4F8A' }}
              />
              Se souvenir de moi
            </label>
            <span style={{ fontSize: '12px', color: '#1B4F8A', cursor: 'pointer', fontWeight: 500 }}>
              Mot de passe oublié ?
            </span>
          </div>

          {/* Error */}
          {error && (
            <p style={{ color: '#C0392B', fontSize: '12px', marginBottom: '1rem' }}>
              {error}
            </p>
          )}

          {/* Button */}
          <button
            onClick={handleLogin}
            disabled={loading}
            style={{
              width: '100%', padding: '11px',
              background: loading ? '#aaa' : '#0D2D5E',
              color: '#fff', border: 'none', borderRadius: '8px',
              fontSize: '14px', fontWeight: 500, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              marginBottom: '1rem'
            }}
          >
            <i className="ti ti-login" style={{ fontSize: '16px' }} />
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>

          {/* Lien signup */}
          <div style={{ textAlign: 'center', fontSize: '13px', color: '#888' }}>
            Pas encore de compte ?{' '}
            <span
              onClick={() => window.location.href = '/signup'}
              style={{ color: '#1B4F8A', cursor: 'pointer', fontWeight: 500 }}
            >
              Créer un compte
            </span>
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '5px', marginTop: '1.5rem', paddingTop: '1.25rem',
            borderTop: '1px solid #f0f0f0', fontSize: '11px', color: '#bbb'
          }}>
            <i className="ti ti-shield-lock" style={{ fontSize: '13px' }} />
            Connexion sécurisée — accès restreint au personnel autorisé
          </div>
        </div>
      </div>
    </div>
  )
}