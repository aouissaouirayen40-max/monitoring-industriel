import { useEffect, useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'

interface Mesure {
  id: number
  temperature: number
  vitesse: number
  couple: number
  usure: number
  recorded_at: string
}

interface Props {
  machineId: number
  machineNom: string
}

export default function Graphiques({ machineId, machineNom }: Props) {
  const [donnees, setDonnees] = useState<Mesure[]>([])

  useEffect(() => {
    const charger = () => {
      fetch(`http://localhost:3000/api/mesures/${machineId}`)
        .then(r => r.json())
        .then(data => {
          const formate = [...data].reverse().map((d: Mesure) => ({
            ...d,
            temperature: parseFloat(String(d.temperature)),
            vitesse:     d.vitesse,
            couple:      parseFloat(String(d.couple)),
            usure:       d.usure,
            heure:       new Date(d.recorded_at).toLocaleTimeString('fr-FR')
          }))
          setDonnees(formate)
        })
    }
    charger()
    const interval = setInterval(charger, 3000)
    return () => clearInterval(interval)
  }, [machineId])

  return (
    <div style={{
      background: '#fff', borderRadius: '12px',
      padding: '1.5rem', marginBottom: '1rem',
      boxShadow: '0 1px 8px rgba(0,0,0,0.06)'
    }}>
      <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#1a1a2e', marginBottom: '1.5rem' }}>
        {machineNom} — Données capteurs en temps réel
      </h3>

      {donnees.length === 0 ? (
        <p style={{ color: '#aaa', fontSize: '13px', textAlign: 'center', padding: '2rem' }}>
          En attente de données...
        </p>
      ) : (
        <>
          {/* Température */}
          <div style={{ marginBottom: '1.5rem' }}>
            <p style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>
              Température (°C)
            </p>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={donnees}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="heure" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line
                  type="monotone" dataKey="temperature"
                  stroke="#C0392B" strokeWidth={2}
                  dot={false} name="Température (°C)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Vitesse */}
          <div style={{ marginBottom: '1.5rem' }}>
            <p style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>
              Vitesse (rpm)
            </p>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={donnees}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="heure" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line
                  type="monotone" dataKey="vitesse"
                  stroke="#0D2D5E" strokeWidth={2}
                  dot={false} name="Vitesse (rpm)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Couple + Usure */}
          <div>
            <p style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>
              Couple (Nm) et Usure (min)
            </p>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={donnees}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="heure" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone" dataKey="couple"
                  stroke="#1A7A3C" strokeWidth={2}
                  dot={false} name="Couple (Nm)"
                />
                <Line
                  type="monotone" dataKey="usure"
                  stroke="#D35400" strokeWidth={2}
                  dot={false} name="Usure (min)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  )
}