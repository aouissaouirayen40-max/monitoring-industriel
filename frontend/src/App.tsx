import { useState } from 'react'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Dashboard from './pages/Dashboard'
import Alertes from './pages/Alertes'
import Feed from './pages/Feed'

function App() {
  const user = localStorage.getItem('user')
  const path = window.location.pathname
  const [page, setPage] = useState('dashboard')

  // Pages publiques
  if (path === '/signup') return <SignUp />
  if (!user) return <Login />

  const userObj = JSON.parse(user)

  return (
    <div style={{
      minHeight: '100vh',
      background: '#F0F2F5',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    }}>

      {/* Navbar */}
      <div style={{
        background: '#0D2D5E',
        padding: '1rem 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '36px', height: '36px',
              background: 'rgba(255,255,255,0.15)',
              borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <i className="ti ti-activity" style={{ fontSize: '18px', color: '#fff' }} />
            </div>
            <span style={{ fontSize: '16px', fontWeight: 600, color: '#fff' }}>
              IndustrialMonitor
            </span>
          </div>

          {/* Navigation */}
          {[
            { id: 'dashboard', label: 'Dashboard',   icon: 'ti-layout-dashboard' },
            { id: 'alertes',   label: 'Alertes',     icon: 'ti-bell' },
            { id: 'feed',      label: 'Feed social',  icon: 'ti-messages' },
          ].map(nav => (
            <button
              key={nav.id}
              onClick={() => setPage(nav.id)}
              style={{
                background: page === nav.id ? 'rgba(255,255,255,0.15)' : 'transparent',
                color: '#fff', border: 'none', padding: '6px 14px',
                borderRadius: '6px', fontSize: '13px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '6px'
              }}
            >
              <i className={`ti ${nav.icon}`} />
              {nav.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>
            {userObj.nom} — {userObj.role}
          </span>
          <button
            onClick={() => {
              localStorage.removeItem('user')
              window.location.href = '/'
            }}
            style={{
              padding: '6px 14px',
              background: 'rgba(255,255,255,0.1)',
              color: '#fff', border: 'none',
              borderRadius: '6px', fontSize: '12px', cursor: 'pointer'
            }}
          >
            Déconnexion
          </button>
        </div>
      </div>

      {/* Pages */}
      {page === 'dashboard' && <Dashboard />}
      {page === 'alertes'   && <Alertes />}
      {page === 'feed'      && <Feed />}
    </div>
  )
}

export default App