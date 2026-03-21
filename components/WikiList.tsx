'use client'
import React, { useEffect, useState } from 'react'
import { supabase, WikiPost, getIsAdmin } from '@/lib/supabase'

interface Props {
  refreshTrigger: number
  search: string
  activeTab: string
  sort: 'recent' | 'likes'
  isUnlocked: boolean
}

interface Comment {
  id: number
  post_id: number
  author_id: string | null
  parent_id: number | null
  content: string
  created_at: string
  profiles?: { nickname: string }
  replies?: Comment[]
}

const COLORS = ['#3182f6', '#00c073', '#8b5cf6', '#f04452', '#f5a623']

export default function WikiList({ refreshTrigger, search, activeTab, sort, isUnlocked }: Props) {
  const [posts, setPosts] = useState<WikiPost[]>([])
  const [loading, setLoading] = useState(true)
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set())
  const [selectedPost, setSelectedPost] = useState<WikiPost | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [commentText, setCommentText] = useState('')
  const [replyTo, setReplyTo] = useState<number | null>(null)
  const [replyText, setReplyText] = useState('')
  const [commentLoading, setCommentLoading] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [profileUser, setProfileUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setCurrentUser(data.user))
    getIsAdmin().then(setIsAdmin)
  }, [])

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true)
      let q = supabase
        .from('wiki_posts')
        .select('*, profiles(nickname)')
        .order(sort === 'likes' ? 'likes_count' : 'created_at', { ascending: false })
      if (activeTab !== '전체') q = q.eq('category', activeTab)
      if (search) q = q.ilike('school_name', `%${search}%`)
      const { data } = await q
      if (data) setPosts(data)

      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: likes } = await supabase
          .from('post_likes')
          .select('post_id')
          .eq('user_id', user.id)
        if (likes) setLikedIds(new Set(likes.map((l: any) => l.post_id)))
      }
      setLoading(false)
    }
    fetchPosts()
  }, [search, activeTab, sort, refreshTrigger])

  const fetchComments = async (postId: number) => {
    setCommentLoading(true)
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(nickname)')
      .eq('post_id', postId)
      .is('parent_id', null)
      .order('created_at', { ascending: true })

    if (data) {
      const withReplies = await Promise.all(data.map(async (c: Comment) => {
        const { data: replies } = await supabase
          .from('comments')
          .select('*, profiles(nickname)')
          .eq('parent_id', c.id)
          .order('created_at', { ascending: true })
        return { ...c, replies: replies || [] }
      }))
      setComments(withReplies)
    }
    setCommentLoading(false)
  }

  const handlePostClick = (post: WikiPost) => {
    if (!isUnlocked) return
    setSelectedPost(post)
    setCommentText('')
    setReplyTo(null)
    setReplyText('')
    fetchComments(post.id)
  }

  const handleLike = async (e: React.MouseEvent, post: WikiPost) => {
    e.stopPropagation()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    if (likedIds.has(post.id)) return

    setLikedIds(prev => new Set(prev).add(post.id))
    const newCount = post.likes_count + 1
    setPosts(prev => prev.map(p => p.id === post.id ? { ...p, likes_count: newCount } : p))
    if (selectedPost?.id === post.id) setSelectedPost(prev => prev ? { ...prev, likes_count: newCount } : null)

    await supabase.from('post_likes').insert({ post_id: post.id, user_id: user.id })
    await supabase.from('wiki_posts').update({ likes_count: newCount }).eq('id', post.id)
  }

  const handleDeletePost = async (e: React.MouseEvent, postId: number) => {
    e.stopPropagation()
    if (!confirm('정말 삭제할까요?')) return
    setPosts(prev => prev.filter(p => p.id !== postId))
    if (selectedPost?.id === postId) setSelectedPost(null)
    const { error } = await supabase.from('wiki_posts').delete().eq('id', postId)
    if (error) {
      alert('삭제 실패: ' + error.message)
      const { data } = await supabase
        .from('wiki_posts')
        .select('*, profiles(nickname)')
        .order(sort === 'likes' ? 'likes_count' : 'created_at', { ascending: false })
      if (data) setPosts(data)
    }
  }

  const handleComment = async () => {
    if (!commentText.trim() || !currentUser) return
    await supabase.from('comments').insert({
      post_id: selectedPost!.id,
      author_id: currentUser.id,
      parent_id: null,
      content: commentText.trim()
    })
    setCommentText('')
    fetchComments(selectedPost!.id)
  }

  const handleReply = async (parentId: number) => {
    if (!replyText.trim() || !currentUser) return
    await supabase.from('comments').insert({
      post_id: selectedPost!.id,
      author_id: currentUser.id,
      parent_id: parentId,
      content: replyText.trim()
    })
    setReplyText('')
    setReplyTo(null)
    fetchComments(selectedPost!.id)
  }

  const handleDeleteComment = async (commentId: number) => {
    await supabase.from('comments').delete().eq('id', commentId)
    fetchComments(selectedPost!.id)
  }

  const catStyle: Record<string, { background: string; color: string }> = {
    '면접': { background: '#eef2ff', color: '#4f46e5' },
    '내신': { background: '#e8faf3', color: '#00875a' },
    '팁':  { background: '#fff8eb', color: '#92510b' },
  }

  const CommentItem = ({ c, depth = 0 }: { c: Comment, depth?: number }) => {
    const nick = c.profiles?.nickname ?? '익명'
    const date = new Date(c.created_at)
    const dateStr = `${date.getMonth()+1}/${date.getDate()} ${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`
    const isOwn = currentUser?.id === c.author_id

    return (
      <div style={{ marginLeft: depth > 0 ? '28px' : '0', marginBottom: '8px' }}>
        <div style={{ background: depth > 0 ? '#f8f9fa' : '#f2f4f6',
          borderRadius: '10px', padding: '10px 12px',
          borderLeft: depth > 0 ? '3px solid #3182f6' : 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
            <div style={{ width: '16px', height: '16px', borderRadius: '50%',
              background: COLORS[c.id % COLORS.length], color: '#fff',
              fontSize: '8px', fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {nick[0].toUpperCase()}
            </div>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#191f28' }}>{nick}</span>
            <span style={{ fontSize: '11px', color: '#8b95a1', marginLeft: 'auto' }}>{dateStr}</span>
            {(isOwn || isAdmin) && (
              <button onClick={() => handleDeleteComment(c.id)}
                style={{ fontSize: '11px', color: '#f04452', border: 'none',
                  background: 'transparent', cursor: 'pointer', padding: '0' }}>삭제</button>
            )}
          </div>
          <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.6 }}>{c.content}</div>
          {depth === 0 && currentUser && (
            <button onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}
              style={{ fontSize: '11px', color: '#3182f6', border: 'none',
                background: 'transparent', cursor: 'pointer', marginTop: '4px', padding: '0' }}>
              {replyTo === c.id ? '취소' : '↩ 답글'}
            </button>
          )}
        </div>

        {replyTo === c.id && (
          <div style={{ display: 'flex', gap: '6px', marginTop: '6px', marginLeft: '28px' }}>
            <input value={replyText} onChange={e => setReplyText(e.target.value)}
              placeholder="답글 입력..."
              onKeyDown={e => e.key === 'Enter' && handleReply(c.id)}
              style={{ flex: 1, background: '#f2f4f6', border: '1px solid #e5e8eb',
                borderRadius: '8px', padding: '8px 10px', fontSize: '12px',
                fontFamily: 'inherit', outline: 'none' }} />
            <button onClick={() => handleReply(c.id)}
              style={{ height: '34px', padding: '0 12px', background: '#3182f6', color: '#fff',
                border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 600,
                cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>등록</button>
          </div>
        )}

        {c.replies?.map(r => (
          <div key={r.id}>
            <CommentItem c={r} depth={1} />
          </div>
        ))}
      </div>
    )
  }

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {[1, 2, 3].map(i => (
        <div key={i} style={{ height: '120px', background: '#f2f4f6', borderRadius: '16px' }} />
      ))}
    </div>
  )

  if (posts.length === 0) return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#8b95a1', fontSize: '13px' }}>
      검색 결과가 없습니다.
    </div>
  )

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {posts.map((post) => {
          const isLiked = likedIds.has(post.id)
          const color = COLORS[post.id % COLORS.length]
          const nickname = post.profiles?.nickname ?? '익명'
          const initial = nickname[0].toUpperCase()
          const date = new Date(post.created_at)
          const dateStr = `${date.getMonth() + 1}/${date.getDate()}`
          const cs = catStyle[post.category]

          return (
            <div key={post.id} onClick={() => handlePostClick(post)}
              style={{ background: '#fff', border: '1px solid #e5e8eb',
                borderRadius: '16px', padding: '18px',
                cursor: isUnlocked ? 'pointer' : 'default', transition: 'all .15s' }}
              onMouseEnter={e => { if (isUnlocked) { e.currentTarget.style.borderColor = '#3182f6'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(49,130,246,0.08)' }}}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e8eb'; e.currentTarget.style.boxShadow = 'none' }}>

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

              <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.7,
                marginBottom: '14px', display: '-webkit-box', WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical', overflow: 'hidden',
                filter: isUnlocked ? 'none' : 'blur(4px)',
                userSelect: isUnlocked ? 'auto' : 'none' }}>
                {post.content}
              </div>

              <div style={{ display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid #f2f4f6' }}>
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {isAdmin && (
                    <button onClick={e => handleDeletePost(e, post.id)}
                      style={{ height: '30px', padding: '0 10px', borderRadius: '8px',
                        border: '1px solid #fecaca', background: '#fff5f5',
                        color: '#f04452', fontSize: '11px', fontWeight: 600,
                        cursor: 'pointer', fontFamily: 'inherit', transition: 'all .12s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#f04452'; e.currentTarget.style.color = '#fff' }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#fff5f5'; e.currentTarget.style.color = '#f04452' }}>
                      🗑 삭제
                    </button>
                  )}
                  <button onClick={e => handleLike(e, post)}
                    style={{ display: 'flex', alignItems: 'center', gap: '5px',
                      height: '30px', padding: '0 12px', borderRadius: '8px',
                      border: `1px solid ${isLiked ? '#f04452' : '#e5e8eb'}`,
                      background: isLiked ? '#fff0f1' : 'transparent',
                      color: isLiked ? '#f04452' : '#8b95a1',
                      fontSize: '12px', fontWeight: 600,
                      cursor: isLiked ? 'default' : 'pointer',
                      fontFamily: 'inherit', transition: 'all .12s' }}>
                    {isLiked ? '♥' : '♡'} {post.likes_count}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* 상세 모달 */}
      {selectedPost && (
        <div onClick={() => setSelectedPost(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: '20px', width: '100%', maxWidth: '520px',
              maxHeight: '88vh', overflow: 'hidden', display: 'flex', flexDirection: 'column',
              boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>

            {/* 헤더 */}
            <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid #f2f4f6', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ background: '#ebf3fe', color: '#1e40af', fontSize: '13px',
                  fontWeight: 700, padding: '4px 10px', borderRadius: '6px' }}>
                  {selectedPost.school_name}
                </span>
                <span style={{ ...catStyle[selectedPost.category], fontSize: '12px', fontWeight: 600,
                  padding: '4px 10px', borderRadius: '99px' }}>
                  {selectedPost.category}
                </span>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px' }}>
                  {isAdmin && (
                    <button onClick={e => { handleDeletePost(e, selectedPost.id); setSelectedPost(null) }}
                      style={{ height: '28px', padding: '0 10px', border: '1px solid #fecaca',
                        background: '#fff5f5', color: '#f04452', borderRadius: '8px',
                        fontSize: '11px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                      🗑 삭제
                    </button>
                  )}
                  <button onClick={() => setSelectedPost(null)}
                    style={{ width: '28px', height: '28px', border: 'none',
                      background: '#f2f4f6', borderRadius: '8px',
                      cursor: 'pointer', fontSize: '13px', color: '#8b95a1' }}>✕</button>
                </div>
              </div>
            </div>

            {/* 스크롤 영역 */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>

              {/* 본문 */}
              <div style={{ fontSize: '14px', color: '#191f28', lineHeight: 1.9,
                whiteSpace: 'pre-wrap', marginBottom: '20px',
                padding: '16px', background: '#f8f9fa', borderRadius: '12px' }}>
                {selectedPost.content}
              </div>

              {/* 작성자 + 좋아요 */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%',
                    background: COLORS[selectedPost.id % COLORS.length],
                    color: '#fff', fontSize: '12px', fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    onClick={() => setProfileUser({
                      nickname: selectedPost.profiles?.nickname ?? '익명',
                      color: COLORS[selectedPost.id % COLORS.length]
                    })}>
                    {(selectedPost.profiles?.nickname ?? '익명')[0].toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28', cursor: 'pointer' }}
                      onClick={() => setProfileUser({
                        nickname: selectedPost.profiles?.nickname ?? '익명',
                        color: COLORS[selectedPost.id % COLORS.length]
                      })}>
                      {selectedPost.profiles?.nickname ?? '익명'}
                    </div>
                    <div style={{ fontSize: '11px', color: '#8b95a1' }}>
                      {new Date(selectedPost.created_at).toLocaleDateString('ko-KR')}
                    </div>
                  </div>
                </div>
                <button onClick={e => handleLike(e, selectedPost)}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px',
                    height: '36px', padding: '0 16px', borderRadius: '10px',
                    border: `1.5px solid ${likedIds.has(selectedPost.id) ? '#f04452' : '#e5e8eb'}`,
                    background: likedIds.has(selectedPost.id) ? '#fff0f1' : '#fff',
                    color: likedIds.has(selectedPost.id) ? '#f04452' : '#8b95a1',
                    fontSize: '13px', fontWeight: 700,
                    cursor: likedIds.has(selectedPost.id) ? 'default' : 'pointer',
                    fontFamily: 'inherit' }}>
                  {likedIds.has(selectedPost.id) ? '♥' : '♡'} {selectedPost.likes_count}
                  {likedIds.has(selectedPost.id) && <span style={{ fontSize: '10px' }}>완료</span>}
                </button>
              </div>

              {/* 댓글 섹션 */}
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#191f28', marginBottom: '12px' }}>
                  댓글 {comments.length}개
                </div>

                {currentUser ? (
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                    <input value={commentText} onChange={e => setCommentText(e.target.value)}
                      placeholder="댓글을 입력하세요..."
                      onKeyDown={e => e.key === 'Enter' && handleComment()}
                      style={{ flex: 1, background: '#f2f4f6', border: '1.5px solid #e5e8eb',
                        borderRadius: '10px', padding: '10px 12px', fontSize: '13px',
                        fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }} />
                    <button onClick={handleComment}
                      style={{ height: '40px', padding: '0 14px', background: '#3182f6', color: '#fff',
                        border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
                        cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>등록</button>
                  </div>
                ) : (
                  <div style={{ fontSize: '12px', color: '#8b95a1', marginBottom: '16px',
                    padding: '10px', background: '#f2f4f6', borderRadius: '8px', textAlign: 'center' }}>
                    댓글을 달려면 로그인해주세요
                  </div>
                )}

                {commentLoading ? (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#8b95a1', fontSize: '13px' }}>
                    로딩 중...
                  </div>
                ) : comments.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#8b95a1', fontSize: '13px' }}>
                    첫 댓글을 남겨보세요!
                  </div>
                ) : (
                  comments.map(c => (
                    <div key={c.id}>
                      <CommentItem c={c} />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 프로필 미니 모달 */}
      {profileUser && (
        <div onClick={() => setProfileUser(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)',
            zIndex: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: '20px', padding: '32px 28px',
              width: '100%', maxWidth: '280px', textAlign: 'center',
              boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%',
              background: profileUser.color, color: '#fff', fontSize: '24px', fontWeight: 800,
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              {profileUser.nickname[0].toUpperCase()}
            </div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#191f28', marginBottom: '4px' }}>
              {profileUser.nickname}
            </div>
            <div style={{ fontSize: '12px', color: '#8b95a1', marginBottom: '20px' }}>ScoreWiki 유저</div>
            <button onClick={() => setProfileUser(null)}
              style={{ width: '100%', height: '40px', background: '#f2f4f6', border: 'none',
                borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                color: '#4e5968', fontFamily: 'inherit' }}>닫기</button>
          </div>
        </div>
      )}
    </>
  )
}