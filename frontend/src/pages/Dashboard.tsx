import { useEffect, useState } from 'react'
import Graphiques from '../components/ui/Graphiques'

interface Machine {
  id: number
  nom: string
  localisation: string
  etat: string
}

interface Stats {
  machines: number
  alertes: number
  mesures: number
  posts: number
}

export default function Dashboard() {
  const [machines, setMachines] = useState<Machine[]>([])
  const [stats, setStats]       = useState<Stats>({ machines: 0, alertes: 0, mesures: 0, posts: 0 })

  useEffect(() => {
    fetch('http://localhost:3000/api/machines')
      .then(r => r.json())
      .then(data => {
        setMachines(data)
        setStats(s => ({ ...s, machines: data.length }))
      })

    fetch('http://localhost:3000/api/alertes')
      .then(r => r.json())
      .then(data => setStats(s => ({ ...s, alertes: data.length })))

    fetch('http://localhost:3000/api/posts')
      .then(r => r.json())
      .then(data => setStats(s => ({ ...s, posts: data.length })))
  }, [])

  const couleurEtat = (etat: string) => {
    if (etat === 'critique')      return { bg: '#FEE2E2', color: '#C0392B' }
    if (etat === 'avertissement') return { bg: '#FEF3C7', color: '#D35400' }
    return { bg: '#E8F5EE', color: '#1A7A3C' }
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{ fontSize: '20px', fontWeight: 600, color: '#1a1a2e', marginBottom: '4px' }}>
        Tableau de bord
      </h1>
      <p style={{ fontSize: '13px', color: '#888', marginBottom: '2rem' }}>
        Surveillance en temps réel des machines industrielles
      </p>

      {/* Cards statistiques */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem', marginBottom: '2rem'
      }}>
        {[
          { label: 'Machines actives',    value: stats.machines, icon: 'ti-cpu',        color: '#0D2D5E' },
          { label: 'Alertes ouvertes',    value: stats.alertes,  icon: 'ti-bell',       color: '#C0392B' },
          { label: "Mesures aujourd'hui", value: stats.mesures,  icon: 'ti-chart-line', color: '#1A7A3C' },
          { label: 'Posts dans le feed',  value: stats.posts,    icon: 'ti-messages',   color: '#D35400' },
        ].map((card, i) => (
          <div key={i} style={{
            background: '#fff', borderRadius: '12px',
            padding: '1.25rem', boxShadow: '0 1px 8px rgba(0,0,0,0.06)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: '#888' }}>{card.label}</span>
              <i className={`ti ${card.icon}`} style={{ fontSize: '18px', color: card.color }} />
            </div>
            <div style={{ fontSize: '28px', fontWeight: 700, color: '#1a1a2e' }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* État des machines */}
      <div style={{
        background: '#fff', borderRadius: '12px',
        padding: '1.5rem', boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
        marginBottom: '2rem'
      }}>
        <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#1a1a2e', marginBottom: '1rem' }}>
          État des machines
        </h2>
        {machines.map((machine, i) => {
          const style = couleurEtat(machine.etat)
          return (
            <div key={machine.id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 0',
              borderBottom: i < machines.length - 1 ? '1px solid #f0f2f5' : 'none'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <i className="ti ti-tool" style={{ fontSize: '16px', color: '#888' }} />
                <div>
                  <div style={{ fontSize: '14px', color: '#1a1a2e' }}>{machine.nom}</div>
                  <div style={{ fontSize: '12px', color: '#aaa' }}>{machine.localisation}</div>
                </div>
              </div>
              <span style={{
                fontSize: '11px', fontWeight: 500,
                padding: '3px 10px', borderRadius: '99px',
                background: style.bg, color: style.color
              }}>
                {machine.etat.charAt(0).toUpperCase() + machine.etat.slice(1)}
              </span>
            </div>
          )
        })}
      </div>

      {/* Graphiques temps réel */}
      <div>
        <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#1a1a2e', marginBottom: '1rem' }}>
          Graphiques temps réel
        </h2>
        <Graphiques machineId={1} machineNom="Pompe M-04" />
        <Graphiques machineId={2} machineNom="Moteur M-07" />
        <Graphiques machineId={3} machineNom="Compresseur C-02" />
      </div>
    </div>
  )
}