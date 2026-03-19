'use client'
import { useEffect, useState } from 'react'
import { supabase, WikiPost } from '@/lib/supabase'

interface Props {
  search: string
  activeTab: string
  sort: 'recent' | 'likes'
  isUnlocked: boolean
}

const COLORS = ['#3182f6', '#00c073', '#8b5cf6', '#f04452', '#f5a623']

export default function WikiList({ search, activeTab, sort, isUnlocked }: Props) {
  const [posts, setPosts] = useState<WikiPost[]>([])
  const [loading, setLoading] = useState(true)
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set())

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      let q = supabase
        .from('wiki_posts')
        .select('*, profiles(nickname)')
        .order(sort === 'likes' ? 'likes_count' : 'created_at', { ascending: false })

      if (activeTab !== '전체') q = q.eq('category', activeTab)
      if (search) q = q.ilike('school_name', `%${search}%`)

      const { data } = await q
      if (data) setPosts(data)
      setLoading(false)
    }
    fetch()
  }, [search, activeTab, sort])

  const handleLike = async (post: WikiPost) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const isLiked = likedIds.has(post.id)
    const newCount = isLiked ? post.likes_count - 1 : post.likes_count + 1

    setLikedIds(prev => {
      const next = new Set(prev)
      isLiked ? next.delete(post.id) : next.add(post.id)
      return next
    })
    setPosts(prev => prev.map(p => p.id === post.id ? { ...p, likes_count: newCount } : p))
    await supabase.from('wiki_posts').update({ likes_count: newCount }).eq('id', post.id)
  }

  const catStyle: Record<string, { background: string; color: string }> = {
    '면접': { background: '#eef2ff', color: '#4f46e5' },
    '내신': { background: '#e8faf3', color: '#00875a' },
    '팁':  { background: '#fff8eb', color: '#92510b' },
  }

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {[1, 2, 3].map(i => (
        <div key={i} style={{ height: '120px', background: '#f2f4f6',
          borderRadius: '16px', animation: 'pulse 1.5s infinite' }} />
      ))}
    </div>
  )

  if (posts.length === 0) return (
    <div style={{ textAlign: 'center', padding: '60px 20px',
      color: '#8b95a1', fontSize: '13px' }}>검색 결과가 없습니다.</div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {posts.map((post, i) => {
        const isLiked = likedIds.has(post.id)
        const color = COLORS[post.id % COLORS.length]
        const nickname = post.profiles?.nickname ?? '익명'
        const initial = nickname[0].toUpperCase()
        const date = new Date(post.created_at)
        const dateStr = `${date.getMonth() + 1}/${date.getDate()}`
        const cs = catStyle[post.category]

        return (
          <div key={post.id} style={{ background: '#fff', border: '1px solid #e5e8eb',
            borderRadius: '16px', padding: '18px', cursor: 'pointer',
            transition: 'border-color .15s',
            animationDelay: `${i * 0.04}s` }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = '#c7cdd4')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = '#e5e8eb')}
          >
            {/* 상단 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span style={{ background: '#ebf3fe', color: '#1e40af', fontSize: '12px',
                fontWeight: 700, padding: '3px 9px', borderRadius: '6px' }}>
                {post.school_name}
              </span>
              <span style={{ ...cs, fontSize: '11px', fontWeight: 600,
                padding: '3px 9px', borderRadius: '99px', marginLeft: 'auto' }}>
                {post.category}
              </span>
            </div>

            {/* 본문 */}
            <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.7,
              marginBottom: '14px', display: '-webkit-box', WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical', overflow: 'hidden',
              filter: isUnlocked ? 'none' : 'blur(4px)', userSelect: isUnlocked ? 'auto' : 'none' }}>
              {post.content}
            </div>

            {/* 하단 */}
            <div style={{ display: 'flex', alignItems: 'center',
              justifyContent: 'space-between', paddingTop: '12px',
              borderTop: '1px solid #f2f4f6' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px',
                fontSize: '12px', color: '#8b95a1' }}>
                <div style={{ width: '18px', height: '18px', borderRadius: '50%',
                  background: color, color: '#fff', fontSize: '9px', fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {initial}
                </div>
                <span>{nickname}</span>
                <span>·</span>
                <span>{dateStr}</span>
              </div>
              <button onClick={e => { e.stopPropagation(); handleLike(post) }}
                style={{ display: 'flex', alignItems: 'center', gap: '5px',
                  height: '30px', padding: '0 12px', borderRadius: '8px',
                  border: `1px solid ${isLiked ? '#f04452' : '#e5e8eb'}`,
                  background: isLiked ? '#fff0f1' : 'transparent',
                  color: isLiked ? '#f04452' : '#8b95a1',
                  fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                  fontFamily: 'inherit', transition: 'all .12s' }}>
                {isLiked ? '♥' : '♡'} {post.likes_count}
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
