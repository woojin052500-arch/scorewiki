'use client'
import React, { useEffect, useState } from 'react'
import { supabase, getIsAdmin } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import UserNickname from '@/components/common/UserNickname'

const UNLOCK_COST = 50

interface Comment {
  id: number
  post_id: number
  author_id: string | null
  parent_id: number | null
  content: string
  created_at: string
  profiles?: { nickname: string; role: string; total_likes: number; is_pioneer: boolean }
  replies?: Comment[]
}

const COLORS = ['#3182f6', '#00c073', '#8b5cf6', '#f04452', '#f5a623']

export default function PostDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [post, setPost] = useState<any>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [commentText, setCommentText] = useState('')
  const [replyTo, setReplyTo] = useState<number | null>(null)
  const [replyText, setReplyText] = useState('')
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [editSchool, setEditSchool] = useState('')
  const [editCategory, setEditCategory] = useState<string>('면접')
  const [editContent, setEditContent] = useState('')
  const [isPostUnlocked, setIsPostUnlocked] = useState(false)
  const [myPoints, setMyPoints] = useState(0)
  const [unlocking, setUnlocking] = useState(false)
  const [equippedBadgesByUser, setEquippedBadgesByUser] = useState<Record<string, string[]>>({})

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUser(user)
      const adminStatus = await getIsAdmin()
      setIsAdmin(adminStatus)

      const { data } = await supabase
        .from('wiki_posts')
        .select('*, author_profile:profiles!author_id(total_likes, is_special, is_pioneer)')
        .eq('id', params.id)
        .single()

      if (!data) { router.push('/wiki'); return }
      setPost(data)
      setEditSchool(data.school_name)
      setEditCategory(data.category)
      setEditContent(data.content)

      const isOwner = user?.id === data.author_id
      if (isOwner || adminStatus) {
        setIsPostUnlocked(true)
      } else if (user) {
        const { data: unlock } = await supabase
          .from('post_unlocks')
          .select('id')
          .eq('user_id', user.id)
          .eq('post_id', params.id)
          .maybeSingle()
        setIsPostUnlocked(!!unlock)

        const { data: profile } = await supabase
          .from('profiles').select('points').eq('id', user.id).single()
        setMyPoints(profile?.points ?? 0)
      }

      if (user) {
        const { data: likes } = await supabase
          .from('post_likes').select('post_id').eq('user_id', user.id)
        if (likes) setLikedIds(new Set(likes.map((l: any) => l.post_id)))
      }

      fetchComments()
      setLoading(false)
    }
    init()
  }, [params.id])

  const fetchComments = async () => {
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(nickname, role, total_likes, is_pioneer)')
      .eq('post_id', params.id)
      .is('parent_id', null)
      .order('created_at', { ascending: true })
    if (data) {
      const withReplies = await Promise.all(data.map(async (c: Comment) => {
        const { data: replies } = await supabase
          .from('comments')
          .select('*, profiles(nickname, role, total_likes, is_pioneer)')
          .eq('parent_id', c.id)
          .order('created_at', { ascending: true })
        return { ...c, replies: replies || [] }
      }))
      setComments(withReplies)

      const userIds = Array.from(new Set(
        withReplies.flatMap(comment => [
          comment.author_id,
          ...(comment.replies ?? []).map(reply => reply.author_id),
        ]).filter(Boolean)
      )) as string[]

      if (userIds.length > 0) {
        const { data: badgeRows } = await supabase
          .from('user_badges')
          .select('user_id, badge_id, equipped_slot')
          .in('user_id', userIds)
          .not('equipped_slot', 'is', null)
          .order('equipped_slot')

        const badgeMap: Record<string, string[]> = {}
        ;(badgeRows ?? []).forEach((row: any) => {
          badgeMap[row.user_id] ??= []
          badgeMap[row.user_id].push(row.badge_id)
        })
        setEquippedBadgesByUser(prev => ({ ...prev, ...badgeMap }))
      }
    }
  }

  const handleUnlock = async () => {
    if (!currentUser) { router.push('/wiki'); return }
    if (myPoints < UNLOCK_COST) {
      if (confirm(`포인트가 부족해요. (보유: ${myPoints}P)\n충전 페이지로 이동할까요?`)) {
        router.push('/points')
      }
      return
    }
    if (!confirm(`${UNLOCK_COST}P를 사용해 이 게시글을 열람할까요? (보유: ${myPoints}P)`)) return

    setUnlocking(true)
    const { error } = await supabase.rpc('unlock_post', {
      p_user_id: currentUser.id,
      p_post_id: Number(params.id),
      p_cost: UNLOCK_COST
    })
    setUnlocking(false)

    if (error) { alert('오류: ' + error.message); return }
    setIsPostUnlocked(true)
    setMyPoints(prev => prev - UNLOCK_COST)
  }

  const handleLike = async () => {
    if (!currentUser || !post) return
    if (likedIds.has(post.id)) return
    setLikedIds(prev => new Set(prev).add(post.id))
    const newCount = post.likes_count + 1
    setPost((prev: any) => prev ? { ...prev, likes_count: newCount } : null)
    await supabase.from('post_likes').insert({ post_id: post.id, user_id: currentUser.id })
    await supabase.from('wiki_posts').update({ likes_count: newCount }).eq('id', post.id)
  }

  const handleDelete = async () => {
    if (!confirm('정말 삭제할까요?')) return
    await supabase.from('wiki_posts').delete().eq('id', post.id)
    router.push('/wiki')
  }

  const handleSaveEdit = async () => {
    if (!editSchool.trim() || !editContent.trim()) { alert('학교명과 내용을 입력해주세요.'); return }
    const { error } = await supabase.from('wiki_posts')
      .update({ school_name: editSchool.trim(), category: editCategory, content: editContent.trim() })
      .eq('id', post.id)
    if (error) { alert('수정 실패: ' + error.message); return }
    setPost((prev: any) => prev ? { ...prev, school_name: editSchool, category: editCategory, content: editContent } : null)
    setEditMode(false)
  }

  const handleComment = async () => {
    if (!commentText.trim() || !currentUser) return
    await supabase.from('comments').insert({
      post_id: Number(params.id), author_id: currentUser.id,
      parent_id: null, content: commentText.trim()
    })
    setCommentText('')
    fetchComments()
  }

  const handleReply = async (parentId: number) => {
    if (!replyText.trim() || !currentUser) return
    await supabase.from('comments').insert({
      post_id: Number(params.id), author_id: currentUser.id,
      parent_id: parentId, content: replyText.trim()
    })
    setReplyText(''); setReplyTo(null)
    fetchComments()
  }

  const handleDeleteComment = async (commentId: number) => {
    await supabase.from('comments').delete().eq('id', commentId)
    fetchComments()
  }

  const catStyle: Record<string, { background: string; color: string }> = {
    '면접':       { background: '#eef2ff', color: '#4f46e5' },
    '내신':       { background: '#e8faf3', color: '#00875a' },
    '팁':         { background: '#fff8eb', color: '#92510b' },
    '잡담':       { background: '#f3f4f6', color: '#374151' },
    '합격후기':   { background: '#fdf2f8', color: '#9d174d' },
    '학교자랑':   { background: '#eff6ff', color: '#1d4ed8' },
    '오늘의질문': { background: '#f0fdf4', color: '#166534' },
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box', background: '#f2f4f6',
    border: '1.5px solid #e5e8eb', borderRadius: '10px', padding: '10px 12px',
    fontSize: '13px', color: '#191f28', fontFamily: 'inherit', outline: 'none',
  }

  const RoleBadge = ({ role }: { role?: string }) => {
    if (!role || role === 'user') return null
    return (
      <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 6px',
        borderRadius: '99px',
        background: role === 'admin' ? '#191f28' : '#8b5cf6', color: '#fff' }}>
        {role === 'admin' ? '관리자' : '부관리자'}
      </span>
    )
  }

  const CommentItem = ({ c, depth = 0 }: { c: Comment, depth?: number }) => {
    const nick = c.profiles?.nickname ?? '익명'
    const date = new Date(c.created_at)
    const dateStr = `${date.getMonth()+1}/${date.getDate()} ${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`
    const isOwn = currentUser?.id === c.author_id
    const commentBadges = c.author_id ? (equippedBadgesByUser[c.author_id] ?? []) : []
    return (
      <div style={{ marginLeft: depth > 0 ? '24px' : '0', marginBottom: '8px' }}>
        <div style={{ background: depth > 0 ? '#f8f9fa' : '#f2f4f6', borderRadius: '10px',
          padding: '10px 12px', borderLeft: depth > 0 ? '3px solid #3182f6' : 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px',
            marginBottom: '4px', flexWrap: 'wrap' }}>
            <div style={{ width: '16px', height: '16px', borderRadius: '50%',
              background: COLORS[c.id % COLORS.length], color: '#fff',
              fontSize: '8px', fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0 }}>
              {nick[0].toUpperCase()}
            </div>
            <UserNickname nickname={nick} badges={commentBadges} size="sm" />
            <RoleBadge role={c.profiles?.role} />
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
          <div style={{ display: 'flex', gap: '6px', marginTop: '6px', marginLeft: '24px' }}>
            <input value={replyText} onChange={e => setReplyText(e.target.value)}
              placeholder="답글 입력..." onKeyDown={e => e.key === 'Enter' && handleReply(c.id)}
              style={{ ...inputStyle, fontSize: '12px', padding: '8px 10px' }} />
            <button onClick={() => handleReply(c.id)}
              style={{ height: '34px', padding: '0 12px', background: '#3182f6', color: '#fff',
                border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 600,
                cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>등록</button>
          </div>
        )}
        {c.replies?.map(r => <div key={r.id}><CommentItem c={r} depth={1} /></div>)}
      </div>
    )
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#f2f4f6', display: 'flex',
      alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: '14px', color: '#8b95a1' }}>로딩 중...</div>
    </div>
  )

  if (!post) return null

  const isOwner = currentUser?.id === post.author_id
  const isLiked = likedIds.has(post.id)
  const authorBadges = post.author_id ? (equippedBadgesByUser[post.author_id] ?? []) : []

  useEffect(() => {
    const loadPostAuthorBadges = async () => {
      if (!post?.author_id) return
      const { data: badgeRows } = await supabase
        .from('user_badges')
        .select('user_id, badge_id, equipped_slot')
        .eq('user_id', post.author_id)
        .not('equipped_slot', 'is', null)
        .order('equipped_slot')

      const badges = (badgeRows ?? []).map((row: any) => row.badge_id)
      setEquippedBadgesByUser(prev => ({ ...prev, [post.author_id]: badges }))
    }
    void loadPostAuthorBadges()
  }, [post?.author_id])

  return (
    <div style={{ minHeight: '100vh', background: '#f2f4f6',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* NAV */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px',
        position: 'sticky', top: 0, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: 'none', background: '#f2f4f6',
            borderRadius: '8px', cursor: 'pointer', fontSize: '16px', display: 'flex',
            alignItems: 'center', justifyContent: 'center' }}>←</button>
        <span style={{ fontSize: '16px', fontWeight: 800, letterSpacing: '-0.5px', flex: 1 }}>
          Score<span style={{ color: '#3182f6' }}>Wiki</span>
        </span>
        {isAdmin && !editMode && (
          <div style={{ display: 'flex', gap: '6px' }}>
            <button onClick={() => setEditMode(true)}
              style={{ height: '32px', padding: '0 12px', background: '#f2f4f6',
                border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 600,
                cursor: 'pointer', color: '#4e5968', fontFamily: 'inherit' }}>✏️ 수정</button>
            <button onClick={handleDelete}
              style={{ height: '32px', padding: '0 12px', background: '#fff5f5',
                border: '1px solid #fecaca', borderRadius: '8px', fontSize: '12px',
                fontWeight: 600, cursor: 'pointer', color: '#f04452',
                fontFamily: 'inherit' }}>🗑 삭제</button>
          </div>
        )}
      </nav>

      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '20px 16px' }}>

        {/* 게시글 카드 */}
        <div style={{ background: '#fff', borderRadius: '20px', padding: '24px',
          marginBottom: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <span style={{ background: '#ebf3fe', color: '#1e40af', fontSize: '13px',
              fontWeight: 700, padding: '4px 10px', borderRadius: '6px' }}>
              {post.school_name}
            </span>
            <span style={{ ...(catStyle[post.category] ?? {}), fontSize: '12px',
              fontWeight: 600, padding: '4px 10px', borderRadius: '99px' }}>
              {post.category}
            </span>
          </div>

          {/* 잠금 상태 */}
          {!isPostUnlocked ? (
            <div>
              {/* 미리보기 */}
              <div style={{ position: 'relative', marginBottom: '16px' }}>
                <div style={{ fontSize: '14px', color: '#191f28', lineHeight: 1.9,
                  whiteSpace: 'pre-wrap', display: '-webkit-box',
                  WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {post.content}
                </div>
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0,
                  height: '48px',
                  background: 'linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,1))',
                  pointerEvents: 'none' }} />
              </div>

              {/* 잠금 CTA */}
              <div style={{ borderRadius: '16px', padding: '20px', textAlign: 'center',
                background: currentUser ? '#f0f7ff' : 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
                border: `1px solid ${currentUser ? '#bfdbfe' : '#86efac'}` }}>
                {currentUser ? (
                  <>
                    <div style={{ fontSize: '20px', marginBottom: '8px' }}>🔒</div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#1e40af',
                      marginBottom: '4px' }}>
                      포인트로 전체 내용 열람하기
                    </div>
                    <div style={{ fontSize: '12px', color: '#3b82f6', marginBottom: '16px' }}>
                      보유 <span style={{ fontWeight: 700 }}>{myPoints}P</span> ·
                      열람 비용 <span style={{ fontWeight: 700 }}>{UNLOCK_COST}P</span>
                      {myPoints < UNLOCK_COST && (
                        <span style={{ color: '#f04452', marginLeft: '6px' }}>(포인트 부족)</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <button onClick={handleUnlock} disabled={unlocking}
                        style={{ height: '42px', padding: '0 20px', borderRadius: '12px',
                          background: myPoints >= UNLOCK_COST ? '#3182f6' : '#e5e8eb',
                          color: myPoints >= UNLOCK_COST ? '#fff' : '#8b95a1',
                          border: 'none', fontSize: '13px', fontWeight: 700,
                          cursor: myPoints >= UNLOCK_COST && !unlocking ? 'pointer' : 'not-allowed',
                          fontFamily: 'inherit' }}>
                        {unlocking ? '처리 중...' :
                          myPoints >= UNLOCK_COST ? `🔓 ${UNLOCK_COST}P로 열람하기` : '포인트 부족'}
                      </button>
                      {myPoints < UNLOCK_COST && (
                        <button onClick={() => router.push('/points')}
                          style={{ height: '42px', padding: '0 20px', borderRadius: '12px',
                            background: '#3182f6', color: '#fff', border: 'none',
                            fontSize: '13px', fontWeight: 700, cursor: 'pointer',
                            fontFamily: 'inherit' }}>⚡ 충전하기</button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: '20px', marginBottom: '8px' }}>🎁</div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#166534',
                      marginBottom: '4px' }}>
                      회원가입하고 25P 무료로 받으세요!
                    </div>
                    <div style={{ fontSize: '12px', color: '#16a34a', marginBottom: '16px' }}>
                      가입 즉시 25P 지급 → 족보 2개 바로 열람 가능
                    </div>
                    <button onClick={() => router.push('/wiki')}
                      style={{ height: '42px', padding: '0 24px', borderRadius: '12px',
                        background: '#16a34a', color: '#fff', border: 'none',
                        fontSize: '13px', fontWeight: 700, cursor: 'pointer',
                        fontFamily: 'inherit' }}>무료 회원가입 →</button>
                  </>
                )}
              </div>
            </div>
          ) : (
            editMode ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input value={editSchool} onChange={e => setEditSchool(e.target.value)}
                    placeholder="학교명" style={{ ...inputStyle, flex: 1 }} />
                  <select value={editCategory} onChange={e => setEditCategory(e.target.value)}
                    style={{ ...inputStyle, width: '100px' }}>
                    {['면접','내신','팁','잡담','합격후기','학교자랑','오늘의질문'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <textarea value={editContent} onChange={e => setEditContent(e.target.value)}
                  rows={8} style={{ ...inputStyle, resize: 'none', lineHeight: 1.7 }} />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={handleSaveEdit}
                    style={{ flex: 1, height: '44px', background: '#3182f6', color: '#fff',
                      border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 700,
                      cursor: 'pointer', fontFamily: 'inherit' }}>저장</button>
                  <button onClick={() => setEditMode(false)}
                    style={{ flex: 1, height: '44px', background: '#f2f4f6', color: '#4e5968',
                      border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 600,
                      cursor: 'pointer', fontFamily: 'inherit' }}>취소</button>
                </div>
              </div>
            ) : (
              <div style={{ fontSize: '14px', color: '#191f28', lineHeight: 1.9,
                whiteSpace: 'pre-wrap', marginBottom: '20px' }}>
                {post.content}
              </div>
            )
          )}

          {/* 작성자 + 좋아요 */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            paddingTop: '16px', borderTop: '1px solid #f2f4f6',
            marginTop: isPostUnlocked ? 0 : '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
              onClick={() => post.author_id && router.push(`/profile/${post.author_id}`)}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%',
                background: COLORS[post.id % COLORS.length], color: '#fff',
                fontSize: '14px', fontWeight: 700, display: 'flex',
                alignItems: 'center', justifyContent: 'center' }}>
                {(post.author_nickname ?? '익명')[0].toUpperCase()}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                  <UserNickname nickname={post.author_nickname ?? '익명'} badges={authorBadges} size="md" />
                </div>
                <div style={{ fontSize: '11px', color: '#8b95a1' }}>
                  {new Date(post.created_at).toLocaleDateString('ko-KR')}
                </div>
              </div>
            </div>
            <button onClick={handleLike}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '38px',
                padding: '0 16px', borderRadius: '10px',
                border: `1.5px solid ${isLiked ? '#f04452' : '#e5e8eb'}`,
                background: isLiked ? '#fff0f1' : '#fff',
                color: isLiked ? '#f04452' : '#8b95a1', fontSize: '13px', fontWeight: 700,
                cursor: isLiked ? 'default' : 'pointer', fontFamily: 'inherit' }}>
              {isLiked ? '♥' : '♡'} {post.likes_count}
            </button>
          </div>
        </div>

        {/* 댓글 - 잠금 해제된 경우만 */}
        {isPostUnlocked && (
          <div style={{ background: '#fff', borderRadius: '20px', padding: '24px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#191f28', marginBottom: '16px' }}>
              댓글 {comments.length}개
            </div>

            {currentUser ? (
              <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                <input value={commentText} onChange={e => setCommentText(e.target.value)}
                  placeholder="댓글을 입력하세요..."
                  onKeyDown={e => e.key === 'Enter' && handleComment()}
                  style={inputStyle} />
                <button onClick={handleComment}
                  style={{ height: '42px', padding: '0 16px', background: '#3182f6', color: '#fff',
                    border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
                    cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>등록</button>
              </div>
            ) : (
              <div style={{ fontSize: '13px', color: '#8b95a1', marginBottom: '16px',
                padding: '12px', background: '#f2f4f6', borderRadius: '10px', textAlign: 'center' }}>
                댓글을 달려면 로그인해주세요
              </div>
            )}

            {comments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px', color: '#8b95a1', fontSize: '13px' }}>
                첫 댓글을 남겨보세요!
              </div>
            ) : (
              comments.map(c => <div key={c.id}><CommentItem c={c} /></div>)
            )}
          </div>
        )}
      </div>
    </div>
  )
}
