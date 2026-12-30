import { useState } from 'react'

export default function SignUp() {
  const [nom, setNom]           = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole]         = useState('operateur')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [success, setSuccess]   = useState('')

  const handleSignUp = async () => {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const res = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom,
          email,
          mot_de_passe: password,
          role
        })
      })

      const data = await res.json()

      if (data.user) {
        setSuccess('Compte créé avec succès ! Vous pouvez vous connecter.')
        setTimeout(() => {
          window.location.href = '/'
        }, 2000)
      } else {
        setError("Erreur lors de la création du compte")
      }
    } catch {
      setError('Serveur hors ligne')
    }

    setLoading(false)
  }

  const roles = [
    { value: 'operateur',   label: 'Opérateur' },
    { value: 'technicien',  label: 'Technicien' },
    { value: 'responsable', label: 'Responsable' },
  ]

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
        maxWidth: '420px',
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
          <div>
            <div style={{ fontSize: '17px', fontWeight: 500, color: '#fff' }}>
              IndustrialMonitor
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
              Créer un compte
            </div>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '2rem' }}>

          {/* Nom */}
          <div style={{ marginBottom: '1.1rem' }}>
            <label style={{
              display: 'block', fontSize: '11px', fontWeight: 600,
              color: '#555', marginBottom: '6px', letterSpacing: '.03em'
            }}>
              NOM COMPLET
            </label>
            <div style={{ position: 'relative' }}>
              <i className="ti ti-user" style={{
                position: 'absolute', left: '12px', top: '50%',
                transform: 'translateY(-50%)', color: '#bbb', fontSize: '16px'
              }} />
              <input
                type="text"
                placeholder="Ahmed Ben Ali"
                value={nom}
                onChange={e => setNom(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px 10px 38px',
                  border: '1px solid #e2e6ea', borderRadius: '8px',
                  background: '#FAFBFC', color: '#1a1a2e',
                  fontSize: '13px', boxSizing: 'border-box' as const, outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Email */}
          <div style={{ marginBottom: '1.1rem' }}>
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

          {/* Mot de passe */}
          <div style={{ marginBottom: '1.1rem' }}>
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

          {/* Rôle */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block', fontSize: '11px', fontWeight: 600,
              color: '#555', marginBottom: '6px', letterSpacing: '.03em'
            }}>
              RÔLE
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
              {roles.map(r => (
                <button
                  key={r.value}
                  onClick={() => setRole(r.value)}
                  style={{
                    padding: '8px 4px',
                    border: `1px solid ${role === r.value ? '#1B4F8A' : '#e2e6ea'}`,
                    borderRadius: '8px',
                    background: role === r.value ? '#EEF4FB' : '#FAFBFC',
                    color: role === r.value ? '#1B4F8A' : '#888',
                    fontSize: '12px', fontWeight: role === r.value ? 600 : 400,
                    cursor: 'pointer'
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          {error && (
            <p style={{ color: '#C0392B', fontSize: '12px', marginBottom: '1rem' }}>
              {error}
            </p>
          )}
          {success && (
            <p style={{ color: '#1A7A3C', fontSize: '12px', marginBottom: '1rem' }}>
              {success}
            </p>
          )}

          {/* Bouton */}
          <button
            onClick={handleSignUp}
            disabled={loading}
            style={{
              width: '100%', padding: '11px',
              background: loading ? '#aaa' : '#0D2D5E',
              color: '#fff', border: 'none', borderRadius: '8px',
              fontSize: '14px', fontWeight: 500, cursor: 'pointer',
              marginBottom: '1rem'
            }}
          >
            {loading ? 'Création...' : 'Créer mon compte'}
          </button>

          {/* Lien vers login */}
          <div style={{ textAlign: 'center', fontSize: '13px', color: '#888' }}>
            Déjà un compte ?{' '}
            <span
              onClick={() => window.location.href = '/'}
              style={{ color: '#1B4F8A', cursor: 'pointer', fontWeight: 500 }}
            >
              Se connecter
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}