'use client'
import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { TierBadge } from '@/lib/tier'

const COLORS = ['#3182f6', '#00c073', '#8b5cf6', '#f04452', '#f5a623']

export default function ProfilePage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const init = async () => {
      const { data: profileData } = await supabase
        .from('profiles').select('*').eq('id', params.id).single()
      setProfile(profileData)

      const { data: postsData } = await supabase
        .from('wiki_posts').select('*')
        .eq('author_id', params.id)
        .order('created_at', { ascending: false })
      if (postsData) setPosts(postsData)

      setLoading(false)
    }
    init()
  }, [params.id])

  const catStyle: Record<string, { background: string; color: string }> = {
    '면접': { background: '#eef2ff', color: '#4f46e5' },
    '내신': { background: '#e8faf3', color: '#00875a' },
    '팁':  { background: '#fff8eb', color: '#92510b' },
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#f2f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: '14px', color: '#8b95a1' }}>로딩 중...</div>
    </div>
  )

  if (!profile) return (
    <div style={{ minHeight: '100vh', background: '#f2f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: '14px', color: '#8b95a1' }}>프로필을 찾을 수 없어요.</div>
    </div>
  )

  const color = COLORS[params.id.charCodeAt(0) % COLORS.length]

  return (
    <div style={{ minHeight: '100vh', background: '#f2f4f6', fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px',
        position: 'sticky', top: 0, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: 'none', background: '#f2f4f6',
            borderRadius: '8px', cursor: 'pointer', fontSize: '16px', display: 'flex',
            alignItems: 'center', justifyContent: 'center' }}>←</button>
        <span style={{ fontSize: '16px', fontWeight: 800, letterSpacing: '-0.5px', flex: 1 }}>
          프로필
        </span>
      </nav>

      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '20px 16px' }}>

        {/* 프로필 카드 */}
        <div style={{ background: '#fff', borderRadius: '20px', padding: '32px 24px',
          marginBottom: '16px', textAlign: 'center', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: color,
            color: '#fff', fontSize: '28px', fontWeight: 800, display: 'flex',
            alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
            {profile.nickname[0].toUpperCase()}
          </div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: '#191f28', marginBottom: '8px' }}>
            {profile.nickname}
          </div>
          <div style={{ marginBottom: '8px' }}>
            <TierBadge totalLikes={profile.total_likes ?? 0} size="md" />
          </div>
          <div style={{ fontSize: '12px', color: '#8b95a1', marginBottom: '20px' }}>
            총 받은 좋아요 {profile.total_likes ?? 0}개 · {new Date(profile.created_at).toLocaleDateString('ko-KR')} 가입
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '32px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '22px', fontWeight: 800, color: '#191f28' }}>{posts.length}</div>
              <div style={{ fontSize: '12px', color: '#8b95a1' }}>등록한 족보</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '22px', fontWeight: 800, color: '#191f28' }}>
                {profile.total_likes ?? 0}
              </div>
              <div style={{ fontSize: '12px', color: '#8b95a1' }}>받은 좋아요</div>
            </div>
          </div>
        </div>

        {/* 게시글 목록 */}
        <div style={{ fontSize: '14px', fontWeight: 700, color: '#191f28', marginBottom: '12px' }}>
          등록한 족보
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {posts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#8b95a1', fontSize: '13px',
              background: '#fff', borderRadius: '16px' }}>
              아직 등록한 족보가 없어요.
            </div>
          ) : posts.map(post => (
            <div key={post.id} onClick={() => router.push(`/wiki/${post.id}`)}
              style={{ background: '#fff', borderRadius: '16px', padding: '16px', cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)', transition: 'all .15s' }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(49,130,246,0.1)' }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{ background: '#ebf3fe', color: '#1e40af', fontSize: '12px',
                  fontWeight: 700, padding: '3px 9px', borderRadius: '6px' }}>
                  {post.school_name}
                </span>
                <span style={{ ...catStyle[post.category], fontSize: '11px', fontWeight: 600,
                  padding: '3px 9px', borderRadius: '99px', marginLeft: 'auto' }}>
                  {post.category}
                </span>
              </div>
              <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.6,
                display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {post.content}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #f2f4f6' }}>
                <span style={{ fontSize: '11px', color: '#8b95a1' }}>
                  {new Date(post.created_at).toLocaleDateString('ko-KR')}
                </span>
                <span style={{ fontSize: '12px', color: '#8b95a1' }}>♡ {post.likes_count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
