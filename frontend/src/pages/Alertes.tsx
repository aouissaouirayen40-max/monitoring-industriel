import { useEffect, useState } from 'react'

interface Alerte {
  id: number
  machine_nom: string
  localisation: string
  score: number
  type_panne: string
  statut: string
  created_at: string
}

export default function Alertes() {
  const [alertes, setAlertes] = useState<Alerte[]>([])
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const charger = () => {
    fetch('http://localhost:3000/api/alertes')
      .then(r => r.json())
      .then(data => setAlertes(data))
  }

  useEffect(() => {
    charger()
    const interval = setInterval(charger, 5000)
    return () => clearInterval(interval)
  }, [])

  const changerStatut = async (id: number, statut: string) => {
    await fetch(`http://localhost:3000/api/alertes/${id}/statut`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statut })
    })
    charger()
  }

  const couleurStatut = (statut: string) => {
    if (statut === 'ouverte')  return { bg: '#FEE2E2', color: '#C0392B' }
    if (statut === 'en_cours') return { bg: '#FEF3C7', color: '#D35400' }
    return { bg: '#E8F5EE', color: '#1A7A3C' }
  }

  const couleurScore = (score: number) => {
    if (score >= 0.7) return '#C0392B'
    if (score >= 0.5) return '#D35400'
    return '#1A7A3C'
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{ fontSize: '20px', fontWeight: 600, color: '#1a1a2e', marginBottom: '4px' }}>
        Panneau des alertes
      </h1>
      <p style={{ fontSize: '13px', color: '#888', marginBottom: '2rem' }}>
        Anomalies détectées automatiquement par l'IA — {alertes.length} alerte(s)
      </p>

      {alertes.length === 0 ? (
        <div style={{
          background: '#fff', borderRadius: '12px', padding: '3rem',
          textAlign: 'center', boxShadow: '0 1px 8px rgba(0,0,0,0.06)'
        }}>
          <i className="ti ti-check" style={{ fontSize: '40px', color: '#1A7A3C' }} />
          <p style={{ color: '#888', marginTop: '1rem' }}>
            Aucune alerte — toutes les machines fonctionnent normalement
          </p>
        </div>
      ) : (
        alertes.map(alerte => {
          const sc = couleurStatut(alerte.statut)
          return (
            <div key={alerte.id} style={{
              background: '#fff', borderRadius: '12px',
              padding: '1.5rem', marginBottom: '1rem',
              boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
              borderLeft: `4px solid ${couleurScore(alerte.score)}`
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: '#1a1a2e', marginBottom: '4px' }}>
                    {alerte.machine_nom} — {alerte.localisation}
                  </div>
                  <div style={{ fontSize: '13px', color: '#888' }}>
                    Type : {alerte.type_panne} | Score IA :
                    <span style={{ color: couleurScore(alerte.score), fontWeight: 600 }}>
                      {' '}{alerte.score}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#aaa', marginTop: '4px' }}>
                    {new Date(alerte.created_at).toLocaleString('fr-FR')}
                  </div>
                </div>
                <span style={{
                  fontSize: '11px', fontWeight: 500,
                  padding: '4px 12px', borderRadius: '99px',
                  background: sc.bg, color: sc.color
                }}>
                  {alerte.statut.replace('_', ' ')}
                </span>
              </div>

              {/* Boutons changement statut */}
              {(user.role === 'technicien' || user.role === 'responsable') && (
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  {alerte.statut === 'ouverte' && (
                    <button
                      onClick={() => changerStatut(alerte.id, 'en_cours')}
                      style={{
                        padding: '6px 14px', fontSize: '12px', fontWeight: 500,
                        background: '#FEF3C7', color: '#D35400',
                        border: '1px solid #D35400', borderRadius: '6px', cursor: 'pointer'
                      }}
                    >
                      Prendre en charge
                    </button>
                  )}
                  {alerte.statut === 'en_cours' && (
                    <button
                      onClick={() => changerStatut(alerte.id, 'resolue')}
                      style={{
                        padding: '6px 14px', fontSize: '12px', fontWeight: 500,
                        background: '#E8F5EE', color: '#1A7A3C',
                        border: '1px solid #1A7A3C', borderRadius: '6px', cursor: 'pointer'
                      }}
                    >
                      Marquer comme résolue
                    </button>
                  )}
                  {alerte.statut === 'resolue' && (
                    <span style={{ fontSize: '12px', color: '#1A7A3C' }}>
                      Alerte résolue
                    </span>
                  )}
                </div>
              )}
            </div>
          )
        })
      )}
    </div>
  )
}