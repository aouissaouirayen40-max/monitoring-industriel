import { useEffect, useState } from 'react'

interface Post {
  id: number
  auteur_nom: string
  auteur_role: string
  message: string
  created_at: string
  alerte_id: number | null
}

interface Commentaire {
  id: number
  auteur_nom: string
  message: string
  created_at: string
}

export default function Feed() {
  const [posts, setPosts]               = useState<Post[]>([])
  const [message, setMessage]           = useState('')
  const [commentaires, setCommentaires] = useState<Record<number, Commentaire[]>>({})
  const [openPost, setOpenPost]         = useState<number | null>(null)
  const [newComment, setNewComment]     = useState<Record<number, string>>({})
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const chargerPosts = () => {
    fetch('http://localhost:3000/api/posts')
      .then(r => r.json())
      .then(data => setPosts(data))
  }

  const chargerCommentaires = async (postId: number) => {
    const res  = await fetch(`http://localhost:3000/api/posts/${postId}`)
    const data = await res.json()
    setCommentaires(prev => ({ ...prev, [postId]: data.commentaires || [] }))
  }

  useEffect(() => {
    chargerPosts()
    const interval = setInterval(chargerPosts, 5000)
    return () => clearInterval(interval)
  }, [])

  const envoyerPost = async () => {
    if (!message.trim()) return
    await fetch('http://localhost:3000/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.id, message })
    })
    setMessage('')
    chargerPosts()
  }

  const envoyerCommentaire = async (postId: number) => {
    const msg = newComment[postId]
    if (!msg?.trim()) return
    await fetch(`http://localhost:3000/api/posts/${postId}/commentaires`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.id, message: msg })
    })
    setNewComment(prev => ({ ...prev, [postId]: '' }))
    chargerCommentaires(postId)
  }

  const toggleCommentaires = (postId: number) => {
    if (openPost === postId) {
      setOpenPost(null)
    } else {
      setOpenPost(postId)
      chargerCommentaires(postId)
    }
  }

  const couleurRole = (role: string) => {
    if (role === 'responsable') return '#0D2D5E'
    if (role === 'technicien')  return '#1A7A3C'
    return '#D35400'
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px' }}>
      <h1 style={{ fontSize: '20px', fontWeight: 600, color: '#1a1a2e', marginBottom: '4px' }}>
        Feed social
      </h1>
      <p style={{ fontSize: '13px', color: '#888', marginBottom: '2rem' }}>
        Communication en temps réel entre opérateurs
      </p>

      {/* Nouveau post */}
      <div style={{
        background: '#fff', borderRadius: '12px',
        padding: '1.25rem', marginBottom: '1.5rem',
        boxShadow: '0 1px 8px rgba(0,0,0,0.06)'
      }}>
        <textarea
          placeholder="Signaler un incident ou partager une information..."
          value={message}
          onChange={e => setMessage(e.target.value)}
          rows={3}
          style={{
            width: '100%', padding: '10px 14px',
            border: '1px solid #e2e6ea', borderRadius: '8px',
            background: '#FAFBFC', fontSize: '13px',
            resize: 'none', boxSizing: 'border-box' as const,
            outline: 'none', marginBottom: '10px'
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={envoyerPost} style={{
            padding: '8px 20px',
            background: '#0D2D5E', color: '#fff',
            border: 'none', borderRadius: '8px',
            fontSize: '13px', fontWeight: 500, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '6px'
          }}>
            <i className="ti ti-send" style={{ fontSize: '14px' }} />
            Publier
          </button>
        </div>
      </div>

      {/* Liste des posts */}
      {posts.length === 0 ? (
        <div style={{
          background: '#fff', borderRadius: '12px', padding: '3rem',
          textAlign: 'center', boxShadow: '0 1px 8px rgba(0,0,0,0.06)'
        }}>
          <i className="ti ti-messages" style={{ fontSize: '40px', color: '#ddd' }} />
          <p style={{ color: '#888', marginTop: '1rem' }}>Aucun post pour le moment</p>
        </div>
      ) : (
        posts.map(post => (
          <div key={post.id} style={{
            background: '#fff', borderRadius: '12px',
            padding: '1.25rem', marginBottom: '1rem',
            boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
            borderLeft: post.alerte_id ? '4px solid #C0392B' : '4px solid #e2e6ea'
          }}>
            {/* En-tête du post */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <div style={{
                width: '36px', height: '36px',
                background: couleurRole(post.auteur_role),
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontSize: '14px', fontWeight: 600, flexShrink: 0
              }}>
                {post.auteur_nom ? post.auteur_nom[0].toUpperCase() : 'S'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#1a1a2e' }}>
                  {post.auteur_nom || 'Système IA'}
                </div>
                <div style={{ fontSize: '11px', color: '#aaa' }}>
                  {new Date(post.created_at).toLocaleString('fr-FR')}
                </div>
              </div>
              {post.alerte_id && (
                <span style={{
                  fontSize: '11px', fontWeight: 500,
                  padding: '3px 10px', borderRadius: '99px',
                  background: '#FEE2E2', color: '#C0392B'
                }}>
                  Alerte IA
                </span>
              )}
            </div>

            {/* Message */}
            <div style={{ fontSize: '13px', color: '#444', lineHeight: 1.6, marginBottom: '12px' }}>
              {post.message}
            </div>

            {/* Bouton commentaires */}
            <button
              onClick={() => toggleCommentaires(post.id)}
              style={{
                background: 'transparent', border: 'none',
                fontSize: '12px', color: '#1B4F8A',
                cursor: 'pointer', padding: '0',
                display: 'flex', alignItems: 'center', gap: '4px'
              }}
            >
              <i className="ti ti-message" style={{ fontSize: '14px' }} />
              {openPost === post.id ? 'Masquer commentaires' : 'Voir commentaires'}
            </button>

            {/* Section commentaires */}
            {openPost === post.id && (
              <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f0f2f5' }}>

                {/* Liste commentaires */}
                {(commentaires[post.id] || []).length === 0 ? (
                  <p style={{ fontSize: '12px', color: '#aaa', marginBottom: '10px' }}>
                    Aucun commentaire
                  </p>
                ) : (
                  (commentaires[post.id] || []).map(c => (
                    <div key={c.id} style={{
                      display: 'flex', gap: '8px', marginBottom: '8px'
                    }}>
                      <div style={{
                        width: '28px', height: '28px',
                        background: '#0D2D5E', borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontSize: '11px', fontWeight: 600, flexShrink: 0
                      }}>
                        {c.auteur_nom ? c.auteur_nom[0].toUpperCase() : '?'}
                      </div>
                      <div style={{
                        background: '#F5F7FA', borderRadius: '8px',
                        padding: '8px 12px', flex: 1
                      }}>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#1a1a2e', marginBottom: '2px' }}>
                          {c.auteur_nom}
                        </div>
                        <div style={{ fontSize: '12px', color: '#555' }}>{c.message}</div>
                        <div style={{ fontSize: '10px', color: '#aaa', marginTop: '4px' }}>
                          {new Date(c.created_at).toLocaleString('fr-FR')}
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {/* Nouveau commentaire */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  <input
                    type="text"
                    placeholder="Écrire un commentaire..."
                    value={newComment[post.id] || ''}
                    onChange={e => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && envoyerCommentaire(post.id)}
                    style={{
                      flex: 1, padding: '8px 12px',
                      border: '1px solid #e2e6ea', borderRadius: '8px',
                      background: '#FAFBFC', fontSize: '12px', outline: 'none'
                    }}
                  />
                  <button
                    onClick={() => envoyerCommentaire(post.id)}
                    style={{
                      padding: '8px 14px',
                      background: '#0D2D5E', color: '#fff',
                      border: 'none', borderRadius: '8px',
                      fontSize: '12px', cursor: 'pointer'
                    }}
                  >
                    <i className="ti ti-send" style={{ fontSize: '13px' }} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  )
}