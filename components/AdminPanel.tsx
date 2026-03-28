'use client'
import React, { useEffect, useState } from 'react'
import { supabase, WikiPost, getUserRole } from '@/lib/supabase'
import { canDelete, canEditPosts, canManageNotices, UserRole } from '@/types/auth'

interface Notice {
  id: number
  title: string
  content: string
  is_active: boolean
  created_at: string
}

interface PointRequest {
  id: number
  user_id: string
  user_nickname: string
  amount: number
  points: number
  status: string
  created_at: string
}

interface ChallengeRoom {
  id: number
  title: string
  description: string
  entry_fee: number
  max_participants: number
  current_participants: number
  status: 'WAITING' | 'ACTIVE' | 'COMPLETED'
  prize_pool: number
  winner_id: string | null
  created_at: string
}

interface Props {
  isAdmin: boolean
}

type Category = '면접' | '내신' | '팁' | '잡담' | '합격후기' | '학교자랑' | '오늘의질문'

export default function AdminPanel({ isAdmin }: Props) {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<'posts' | 'notices' | 'points' | 'challenge'>('posts')
  const [userRole, setUserRole] = useState<UserRole>('user')

  // 게시글
  const [posts, setPosts] = useState<WikiPost[]>([])
  const [postsLoading, setPostsLoading] = useState(false)
  const [editPost, setEditPost] = useState<WikiPost | null>(null)
  const [editContent, setEditContent] = useState('')
  const [editSchool, setEditSchool] = useState('')
  const [editCategory, setEditCategory] = useState<Category>('면접')

  // 공지
  const [notices, setNotices] = useState<Notice[]>([])
  const [noticeTitle, setNoticeTitle] = useState('')
  const [noticeContent, setNoticeContent] = useState('')
  const [editNotice, setEditNotice] = useState<Notice | null>(null)

  // 포인트
  const [requests, setRequests] = useState<PointRequest[]>([])
  const [pointUserId, setPointUserId] = useState('')
  const [pointAmount, setPointAmount] = useState('')
  const [pointDesc, setPointDesc] = useState('')
  const [pointLoading, setPointLoading] = useState(false)
  const [approving, setApproving] = useState<number | null>(null)
  const [rejecting, setRejecting] = useState<number | null>(null)

  // 챌린지
  const [rooms, setRooms] = useState<ChallengeRoom[]>([])
  const [roomsLoading, setRoomsLoading] = useState(false)
  const [newRoomTitle, setNewRoomTitle] = useState('')
  const [newRoomDesc, setNewRoomDesc] = useState('')
  const [creatingRoom, setCreatingRoom] = useState(false)
  const [winnerUserId, setWinnerUserId] = useState('')
  const [givingPrize, setGivingPrize] = useState<number | null>(null)

  useEffect(() => {
    getUserRole().then(setUserRole)
  }, [])

  if (!isAdmin) return null

  // ── fetch 함수들 ──
  const fetchPosts = async () => {
    setPostsLoading(true)
    const { data } = await supabase
      .from('wiki_posts').select('*')
      .order('created_at', { ascending: false })
    if (data) setPosts(data)
    setPostsLoading(false)
  }

  const fetchNotices = async () => {
    const { data } = await supabase
      .from('notices').select('*')
      .order('created_at', { ascending: false })
    if (data) setNotices(data)
  }

  const fetchRequests = async () => {
    const { data } = await supabase
      .from('point_requests').select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
    if (data) setRequests(data)
  }

  const fetchRooms = async () => {
    setRoomsLoading(true)
    const { data } = await supabase
      .from('challenge_rooms').select('*')
      .order('created_at', { ascending: false })
    if (data) setRooms(data)
    setRoomsLoading(false)
  }

  const handleOpen = () => {
    setOpen(true)
    fetchPosts()
    if (canManageNotices(userRole)) {
      fetchNotices()
      fetchRequests()
      fetchRooms()
    }
  }

  // ── 게시글 ──
  const handleDeletePost = async (id: number) => {
    if (!canDelete(userRole)) return
    if (!confirm('정말 삭제할까요?')) return
    await supabase.from('wiki_posts').delete().eq('id', id)
    setPosts(prev => prev.filter(p => p.id !== id))
  }

  const handleEditPost = (post: WikiPost) => {
    if (!canEditPosts(userRole)) return
    setEditPost(post)
    setEditContent(post.content)
    setEditSchool(post.school_name)
    setEditCategory(post.category as Category)
  }

  const handleSavePost = async () => {
    if (!editPost || !canEditPosts(userRole)) return
    if (!editSchool.trim() || !editContent.trim()) { alert('학교명과 내용을 입력해주세요.'); return }
    const { error } = await supabase.from('wiki_posts')
      .update({ school_name: editSchool.trim(), category: editCategory, content: editContent.trim() })
      .eq('id', editPost.id)
    if (error) { alert('수정 실패: ' + error.message); return }
    setPosts(prev => prev.map(p => p.id === editPost.id
      ? { ...p, school_name: editSchool, category: editCategory, content: editContent } : p))
    setEditPost(null)
  }

  // ── 공지 ──
  const handleAddNotice = async () => {
    if (!canManageNotices(userRole)) return
    if (!noticeTitle.trim() || !noticeContent.trim()) { alert('제목과 내용을 입력해주세요.'); return }
    await supabase.from('notices').insert({
      title: noticeTitle.trim(), content: noticeContent.trim(), is_active: true
    })
    setNoticeTitle(''); setNoticeContent('')
    fetchNotices()
  }

  const handleToggleNotice = async (notice: Notice) => {
    if (!canManageNotices(userRole)) return
    await supabase.from('notices').update({ is_active: !notice.is_active }).eq('id', notice.id)
    fetchNotices()
  }

  const handleDeleteNotice = async (id: number) => {
    if (!canManageNotices(userRole)) return
    if (!confirm('공지를 삭제할까요?')) return
    await supabase.from('notices').delete().eq('id', id)
    setNotices(prev => prev.filter(n => n.id !== id))
  }

  const handleSaveNotice = async () => {
    if (!editNotice || !canManageNotices(userRole)) return
    await supabase.from('notices').update({
      title: editNotice.title, content: editNotice.content
    }).eq('id', editNotice.id)
    setEditNotice(null)
    fetchNotices()
  }

  // ── 포인트 ──
  const handleApprove = async (id: number) => {
    setApproving(id)
    const { error } = await supabase.rpc('approve_point_request', { p_request_id: id })
    setApproving(null)
    if (error) { alert('오류: ' + error.message); return }
    alert('포인트 지급 완료!')
    setRequests(prev => prev.filter(r => r.id !== id))
  }

  const handleReject = async (id: number) => {
    if (!confirm('요청을 거절할까요?')) return
    setRejecting(id)
    const { error } = await supabase
      .from('point_requests').update({ status: 'rejected' }).eq('id', id)
    setRejecting(null)
    if (error) { alert('오류: ' + error.message); return }
    setRequests(prev => prev.filter(r => r.id !== id))
  }

  const handleGrantPoints = async () => {
    if (!pointUserId.trim() || !pointAmount) { alert('UUID와 포인트를 입력해주세요.'); return }
    if (!canManageNotices(userRole)) return
    setPointLoading(true)
    const { error } = await supabase.rpc('grant_points', {
      p_user_id: pointUserId.trim(),
      p_amount: Number(pointAmount),
      p_desc: pointDesc || '관리자 지급'
    })
    setPointLoading(false)
    if (error) { alert('오류: ' + error.message); return }
    alert(`${Number(pointAmount).toLocaleString()}P 지급 완료!`)
    setPointUserId(''); setPointAmount(''); setPointDesc('')
  }

  // ── 챌린지 ──
  const handleCreateRoom = async () => {
    if (!newRoomTitle.trim()) { alert('방 제목을 입력해주세요.'); return }
    setCreatingRoom(true)
    const { error } = await supabase.from('challenge_rooms').insert({
      title: newRoomTitle.trim(),
      description: newRoomDesc.trim(),
      entry_fee: 500,
      max_participants: 10,
      status: 'WAITING',
      prize_pool: 0,
    })
    setCreatingRoom(false)
    if (error) { alert('오류: ' + error.message); return }
    alert('챌린지 방 생성 완료!')
    setNewRoomTitle(''); setNewRoomDesc('')
    fetchRooms()
  }

  const handleChangeRoomStatus = async (room: ChallengeRoom, status: 'WAITING' | 'ACTIVE' | 'COMPLETED') => {
    const { error } = await supabase
      .from('challenge_rooms').update({ status }).eq('id', room.id)
    if (error) { alert('오류: ' + error.message); return }
    fetchRooms()
  }

  const handleDeleteRoom = async (id: number) => {
    if (!confirm('챌린지 방을 삭제할까요? 참가자 포인트는 환불되지 않아요.')) return
    await supabase.from('challenge_rooms').delete().eq('id', id)
    setRooms(prev => prev.filter(r => r.id !== id))
  }

  const handleGivePrize = async (room: ChallengeRoom) => {
    if (!winnerUserId.trim()) { alert('우승자 UUID를 입력해주세요.'); return }
    if (!confirm(`상금 ${room.prize_pool}P를 지급할까요?`)) return

    setGivingPrize(room.id)
    // 우승자 포인트 지급
    const { error: pointError } = await supabase.rpc('grant_points', {
      p_user_id: winnerUserId.trim(),
      p_amount: room.prize_pool,
      p_desc: `챌린지 우승 상금: ${room.title}`
    })
    if (pointError) { alert('오류: ' + pointError.message); setGivingPrize(null); return }

    // 방 상태 완료로 변경 + 우승자 저장
    await supabase.from('challenge_rooms').update({
      status: 'COMPLETED',
      winner_id: winnerUserId.trim()
    }).eq('id', room.id)

    setGivingPrize(null)
    setWinnerUserId('')
    alert(`🏆 ${room.prize_pool}P 지급 완료!`)
    fetchRooms()
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box', background: '#f2f4f6',
    border: '1.5px solid #e5e8eb', borderRadius: '10px', padding: '10px 12px',
    fontSize: '13px', color: '#191f28', fontFamily: 'inherit', outline: 'none',
  }

  const roleBadge = userRole === 'admin'
    ? { label: '최고관리자', bg: '#191f28', color: '#fff' }
    : { label: '부관리자', bg: '#8b5cf6', color: '#fff' }

  const ALL_CATEGORIES: Category[] = ['면접', '내신', '팁', '잡담', '합격후기', '학교자랑', '오늘의질문']

  const STATUS_LABEL: Record<string, { label: string; color: string; bg: string }> = {
    WAITING:   { label: '모집 중',  color: '#3182f6', bg: '#ebf3fe' },
    ACTIVE:    { label: '진행 중',  color: '#00875a', bg: '#e8faf3' },
    COMPLETED: { label: '종료',    color: '#8b95a1', bg: '#f2f4f6' },
  }

  const TABS = [
    { key: 'posts',     label: '📝 게시글' },
    { key: 'notices',   label: '📢 공지' },
    { key: 'points',    label: '⚡ 포인트', badge: requests.length },
    { key: 'challenge', label: '⚔️ 챌린지' },
  ]

  return (
    <>
      {/* 관리자 버튼 */}
      <button onClick={handleOpen}
        style={{ position: 'fixed', bottom: '88px', right: '24px', height: '44px',
          padding: '0 18px', background: '#191f28', color: '#fff', border: 'none',
          borderRadius: '12px', fontSize: '13px', fontWeight: 700, cursor: 'pointer',
          fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(0,0,0,0.2)', zIndex: 40,
          display: 'flex', alignItems: 'center', gap: '6px' }}>
        ⚙️ 관리자
        {requests.length > 0 && (
          <span style={{ background: '#f04452', color: '#fff', fontSize: '10px',
            fontWeight: 800, padding: '1px 6px', borderRadius: '99px' }}>
            {requests.length}
          </span>
        )}
      </button>

      {open && (
        <div onClick={() => setOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 80, display: 'flex', alignItems: 'center',
            justifyContent: 'center', padding: '16px' }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: '20px', width: '100%', maxWidth: '640px',
              maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column',
              boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>

            {/* 헤더 */}
            <div style={{ padding: '20px 24px 0', borderBottom: '1px solid #f2f4f6', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontSize: '16px', fontWeight: 800, color: '#191f28' }}>⚙️ 관리자 패널</span>
                <span style={{ marginLeft: '8px', fontSize: '11px', fontWeight: 700,
                  padding: '3px 8px', borderRadius: '99px',
                  background: roleBadge.bg, color: roleBadge.color }}>
                  {roleBadge.label}
                </span>
                <button onClick={() => setOpen(false)}
                  style={{ marginLeft: 'auto', width: '28px', height: '28px', border: 'none',
                    background: '#f2f4f6', borderRadius: '8px', cursor: 'pointer',
                    fontSize: '13px', color: '#8b95a1' }}>✕</button>
              </div>
              <div style={{ display: 'flex', gap: '2px', overflowX: 'auto' }}>
                {TABS.map(t => (
                  canManageNotices(userRole) || t.key === 'posts' ? (
                    <button key={t.key} onClick={() => setTab(t.key as any)}
                      style={{ flexShrink: 0, padding: '8px 12px', fontSize: '12px',
                        fontWeight: tab === t.key ? 700 : 500,
                        color: tab === t.key ? '#3182f6' : '#8b95a1',
                        border: 'none', background: 'transparent', cursor: 'pointer',
                        fontFamily: 'inherit',
                        borderBottom: `2px solid ${tab === t.key ? '#3182f6' : 'transparent'}`,
                        marginBottom: '-1px',
                        display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {t.label}
                      {(t.badge ?? 0) > 0 && (
                        <span style={{ background: '#f04452', color: '#fff', fontSize: '10px',
                          fontWeight: 800, padding: '1px 5px', borderRadius: '99px' }}>
                          {t.badge}
                        </span>
                      )}
                    </button>
                  ) : null
                ))}
              </div>
            </div>

            {/* 콘텐츠 */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>

              {/* ── 게시글 탭 ── */}
              {tab === 'posts' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {postsLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#8b95a1' }}>로딩 중...</div>
                  ) : posts.map(post => (
                    <div key={post.id}
                      style={{ border: '1px solid #e5e8eb', borderRadius: '12px', padding: '14px' }}>
                      {editPost?.id === post.id ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <input value={editSchool} onChange={e => setEditSchool(e.target.value)}
                              placeholder="학교명" style={{ ...inputStyle, flex: 1 }} />
                            <select value={editCategory}
                              onChange={e => setEditCategory(e.target.value as Category)}
                              style={{ ...inputStyle, width: '110px' }}>
                              {ALL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </div>
                          <textarea value={editContent} onChange={e => setEditContent(e.target.value)}
                            rows={4} style={{ ...inputStyle, resize: 'none', lineHeight: 1.6 }} />
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button onClick={handleSavePost}
                              style={{ height: '36px', padding: '0 16px', background: '#3182f6',
                                color: '#fff', border: 'none', borderRadius: '8px',
                                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                                fontFamily: 'inherit' }}>저장</button>
                            <button onClick={() => setEditPost(null)}
                              style={{ height: '36px', padding: '0 16px', background: '#f2f4f6',
                                color: '#4e5968', border: 'none', borderRadius: '8px',
                                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                                fontFamily: 'inherit' }}>취소</button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <span style={{ fontSize: '12px', fontWeight: 700, color: '#1e40af',
                              background: '#ebf3fe', padding: '2px 8px', borderRadius: '6px' }}>
                              {post.school_name}
                            </span>
                            <span style={{ fontSize: '11px', color: '#8b95a1' }}>{post.category}</span>
                            <span style={{ fontSize: '10px', color: '#8b95a1',
                              background: '#f2f4f6', padding: '1px 6px', borderRadius: '4px' }}>
                              {(post as any).board ?? '입시'}
                            </span>
                            <span style={{ fontSize: '11px', color: '#8b95a1', marginLeft: 'auto' }}>
                              {post.author_nickname ?? '익명'} · {new Date(post.created_at).toLocaleDateString('ko-KR')}
                            </span>
                          </div>
                          <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.6,
                            marginBottom: '10px', display: '-webkit-box', WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {post.content}
                          </div>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            {canEditPosts(userRole) && (
                              <button onClick={() => handleEditPost(post)}
                                style={{ height: '30px', padding: '0 12px', background: '#f2f4f6',
                                  color: '#4e5968', border: 'none', borderRadius: '8px',
                                  fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                                  fontFamily: 'inherit' }}>✏️ 수정</button>
                            )}
                            {canDelete(userRole) && (
                              <button onClick={() => handleDeletePost(post.id)}
                                style={{ height: '30px', padding: '0 12px', background: '#fff5f5',
                                  color: '#f04452', border: '1px solid #fecaca', borderRadius: '8px',
                                  fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                                  fontFamily: 'inherit' }}>🗑 삭제</button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* ── 공지 탭 ── */}
              {tab === 'notices' && canManageNotices(userRole) && (
                <div>
                  <div style={{ background: '#f8f9fa', borderRadius: '12px',
                    padding: '16px', marginBottom: '16px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
                      marginBottom: '10px' }}>새 공지 등록</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <input value={noticeTitle} onChange={e => setNoticeTitle(e.target.value)}
                        placeholder="공지 제목" style={inputStyle} />
                      <textarea value={noticeContent} onChange={e => setNoticeContent(e.target.value)}
                        placeholder="공지 내용" rows={3}
                        style={{ ...inputStyle, resize: 'none', lineHeight: 1.6 }} />
                      <button onClick={handleAddNotice}
                        style={{ height: '40px', background: '#3182f6', color: '#fff',
                          border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: 700,
                          cursor: 'pointer', fontFamily: 'inherit' }}>📢 공지 등록</button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {notices.map(notice => (
                      <div key={notice.id}
                        style={{ border: `1px solid ${notice.is_active ? '#3182f6' : '#e5e8eb'}`,
                          borderRadius: '12px', padding: '14px',
                          background: notice.is_active ? '#f0f7ff' : '#fff' }}>
                        {editNotice?.id === notice.id ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <input value={editNotice.title}
                              onChange={e => setEditNotice({ ...editNotice, title: e.target.value })}
                              style={inputStyle} />
                            <textarea value={editNotice.content} rows={3}
                              onChange={e => setEditNotice({ ...editNotice, content: e.target.value })}
                              style={{ ...inputStyle, resize: 'none', lineHeight: 1.6 }} />
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button onClick={handleSaveNotice}
                                style={{ height: '34px', padding: '0 14px', background: '#3182f6',
                                  color: '#fff', border: 'none', borderRadius: '8px',
                                  fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                                  fontFamily: 'inherit' }}>저장</button>
                              <button onClick={() => setEditNotice(null)}
                                style={{ height: '34px', padding: '0 14px', background: '#f2f4f6',
                                  color: '#4e5968', border: 'none', borderRadius: '8px',
                                  fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                                  fontFamily: 'inherit' }}>취소</button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '6px' }}>
                              <span style={{ fontSize: '13px', fontWeight: 700, color: '#191f28' }}>
                                {notice.title}
                              </span>
                              <span style={{ marginLeft: '8px', fontSize: '10px', fontWeight: 700,
                                padding: '2px 7px', borderRadius: '99px',
                                background: notice.is_active ? '#3182f6' : '#e5e8eb',
                                color: notice.is_active ? '#fff' : '#8b95a1' }}>
                                {notice.is_active ? 'ON' : 'OFF'}
                              </span>
                              <span style={{ marginLeft: 'auto', fontSize: '11px', color: '#8b95a1' }}>
                                {new Date(notice.created_at).toLocaleDateString('ko-KR')}
                              </span>
                            </div>
                            <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.6,
                              marginBottom: '10px' }}>{notice.content}</div>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button onClick={() => handleToggleNotice(notice)}
                                style={{ height: '28px', padding: '0 10px',
                                  background: notice.is_active ? '#fff8eb' : '#e8faf3',
                                  color: notice.is_active ? '#92510b' : '#00875a',
                                  border: `1px solid ${notice.is_active ? '#fcd34d' : '#86efac'}`,
                                  borderRadius: '8px', fontSize: '11px', fontWeight: 600,
                                  cursor: 'pointer', fontFamily: 'inherit' }}>
                                {notice.is_active ? '⏸ 비활성화' : '▶ 활성화'}
                              </button>
                              <button onClick={() => setEditNotice(notice)}
                                style={{ height: '28px', padding: '0 10px', background: '#f2f4f6',
                                  color: '#4e5968', border: 'none', borderRadius: '8px',
                                  fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                                  fontFamily: 'inherit' }}>✏️ 수정</button>
                              <button onClick={() => handleDeleteNotice(notice.id)}
                                style={{ height: '28px', padding: '0 10px', background: '#fff5f5',
                                  color: '#f04452', border: '1px solid #fecaca', borderRadius: '8px',
                                  fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                                  fontFamily: 'inherit' }}>🗑 삭제</button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── 포인트 탭 ── */}
              {tab === 'points' && canManageNotices(userRole) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {requests.length > 0 ? (
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#f04452',
                        marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        🔔 승인 대기 중
                        <span style={{ background: '#f04452', color: '#fff', fontSize: '10px',
                          fontWeight: 800, padding: '1px 6px', borderRadius: '99px' }}>
                          {requests.length}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {requests.map(req => (
                          <div key={req.id}
                            style={{ border: '1px solid #fecaca', borderRadius: '12px',
                              padding: '14px', background: '#fff5f5' }}>
                            <div style={{ display: 'flex', alignItems: 'center',
                              justifyContent: 'space-between', marginBottom: '10px' }}>
                              <div>
                                <span style={{ fontSize: '14px', fontWeight: 800, color: '#191f28' }}>
                                  {req.user_nickname}
                                </span>
                                <div style={{ fontSize: '12px', color: '#8b95a1', marginTop: '2px' }}>
                                  {req.amount.toLocaleString()}원 →
                                  <span style={{ color: '#3182f6', fontWeight: 700 }}>
                                    {' '}{req.points.toLocaleString()}P
                                  </span>
                                </div>
                              </div>
                              <span style={{ fontSize: '11px', color: '#8b95a1' }}>
                                {new Date(req.created_at).toLocaleDateString('ko-KR')}
                              </span>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button onClick={() => handleApprove(req.id)}
                                disabled={approving === req.id}
                                style={{ flex: 1, height: '36px',
                                  background: approving === req.id ? '#e5e8eb' : '#3182f6',
                                  color: approving === req.id ? '#8b95a1' : '#fff',
                                  border: 'none', borderRadius: '8px', fontSize: '13px',
                                  fontWeight: 700,
                                  cursor: approving === req.id ? 'not-allowed' : 'pointer',
                                  fontFamily: 'inherit' }}>
                                {approving === req.id ? '처리 중...' : '✅ 승인'}
                              </button>
                              <button onClick={() => handleReject(req.id)}
                                disabled={rejecting === req.id}
                                style={{ height: '36px', padding: '0 16px',
                                  background: rejecting === req.id ? '#e5e8eb' : '#fff5f5',
                                  color: rejecting === req.id ? '#8b95a1' : '#f04452',
                                  border: '1px solid #fecaca', borderRadius: '8px',
                                  fontSize: '13px', fontWeight: 600,
                                  cursor: rejecting === req.id ? 'not-allowed' : 'pointer',
                                  fontFamily: 'inherit' }}>
                                {rejecting === req.id ? '처리 중...' : '❌ 거절'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '20px', color: '#8b95a1',
                      fontSize: '13px', background: '#f8f9fa', borderRadius: '12px' }}>
                      대기 중인 입금 요청이 없어요
                    </div>
                  )}

                  <div style={{ borderTop: '1px solid #f2f4f6', paddingTop: '16px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
                      marginBottom: '12px' }}>⚡ 포인트 직접 지급</div>
                    <div style={{ background: '#f0f7ff', borderRadius: '12px', padding: '12px',
                      border: '1px solid #bfdbfe', marginBottom: '12px' }}>
                      <div style={{ fontSize: '12px', color: '#3b82f6' }}>
                        유저 UUID는 프로필 URL 마지막 부분이에요.<br />
                        예) /profile/<strong>2dfd8ee8-ebfe-4d70...</strong>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <input value={pointUserId} onChange={e => setPointUserId(e.target.value)}
                        placeholder="유저 UUID" style={inputStyle} />
                      <input value={pointAmount} onChange={e => setPointAmount(e.target.value)}
                        type="number" placeholder="지급 포인트 (예: 500)" style={inputStyle} />
                      <input value={pointDesc} onChange={e => setPointDesc(e.target.value)}
                        placeholder="지급 사유 (예: 1만원 입금 확인)" style={inputStyle} />
                      <button onClick={handleGrantPoints} disabled={pointLoading}
                        style={{ height: '44px',
                          background: pointLoading ? '#e5e8eb' : '#3182f6',
                          color: pointLoading ? '#8b95a1' : '#fff',
                          border: 'none', borderRadius: '10px', fontSize: '13px',
                          fontWeight: 700, cursor: pointLoading ? 'not-allowed' : 'pointer',
                          fontFamily: 'inherit' }}>
                        {pointLoading ? '처리 중...' : '⚡ 포인트 지급하기'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ── 챌린지 탭 ── */}
              {tab === 'challenge' && canManageNotices(userRole) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                  {/* 새 방 생성 */}
                  <div style={{ background: 'linear-gradient(135deg, #1e1b4b22, #312e8122)',
                    borderRadius: '12px', padding: '16px',
                    border: '1px solid rgba(99,102,241,0.2)' }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
                      marginBottom: '12px' }}>⚔️ 새 챌린지 방 생성</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <input value={newRoomTitle} onChange={e => setNewRoomTitle(e.target.value)}
                        placeholder="방 제목 (예: 🌅 미라클 모닝 챌린지)" style={inputStyle} />
                      <textarea value={newRoomDesc} onChange={e => setNewRoomDesc(e.target.value)}
                        placeholder="방 설명" rows={2}
                        style={{ ...inputStyle, resize: 'none', lineHeight: 1.6 }} />
                      <button onClick={handleCreateRoom} disabled={creatingRoom}
                        style={{ height: '40px',
                          background: creatingRoom ? '#e5e8eb' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                          color: creatingRoom ? '#8b95a1' : '#fff',
                          border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: 700,
                          cursor: creatingRoom ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
                        {creatingRoom ? '생성 중...' : '⚔️ 방 생성하기 (참가비 500P 고정)'}
                      </button>
                    </div>
                  </div>

                  {/* 방 목록 */}
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
                      marginBottom: '10px' }}>
                      방 목록 ({rooms.length}개)
                    </div>
                    {roomsLoading ? (
                      <div style={{ textAlign: 'center', padding: '20px', color: '#8b95a1' }}>로딩 중...</div>
                    ) : rooms.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '20px', color: '#8b95a1',
                        fontSize: '13px', background: '#f8f9fa', borderRadius: '12px' }}>
                        챌린지 방이 없어요
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {rooms.map(room => {
                          const st = STATUS_LABEL[room.status]
                          return (
                            <div key={room.id}
                              style={{ border: '1px solid #e5e8eb', borderRadius: '14px',
                                padding: '14px', background: '#fff' }}>
                              {/* 방 정보 */}
                              <div style={{ display: 'flex', alignItems: 'flex-start',
                                justifyContent: 'space-between', marginBottom: '10px', gap: '8px' }}>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ display: 'flex', alignItems: 'center',
                                    gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#191f28' }}>
                                      {room.title}
                                    </span>
                                    <span style={{ fontSize: '10px', fontWeight: 700,
                                      padding: '2px 8px', borderRadius: '99px',
                                      background: st.bg, color: st.color }}>
                                      {st.label}
                                    </span>
                                  </div>
                                  <div style={{ fontSize: '11px', color: '#8b95a1', lineHeight: 1.5 }}>
                                    {room.description}
                                  </div>
                                </div>
                                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                  <div style={{ fontSize: '10px', color: '#8b95a1' }}>상금 풀</div>
                                  <div style={{ fontSize: '16px', fontWeight: 900, color: '#d97706' }}>
                                    {room.prize_pool.toLocaleString()}P
                                  </div>
                                </div>
                              </div>

                              {/* 인원 */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px',
                                marginBottom: '12px' }}>
                                <div style={{ flex: 1, height: '4px', background: '#f2f4f6',
                                  borderRadius: '99px', overflow: 'hidden' }}>
                                  <div style={{ height: '100%', borderRadius: '99px',
                                    width: `${(room.current_participants / room.max_participants) * 100}%`,
                                    background: 'linear-gradient(90deg, #6366f1, #8b5cf6)' }} />
                                </div>
                                <span style={{ fontSize: '12px', fontWeight: 700, color: '#4e5968',
                                  flexShrink: 0 }}>
                                  {room.current_participants}/{room.max_participants}명
                                </span>
                              </div>

                              {/* 상태 변경 버튼 */}
                              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap',
                                marginBottom: room.status === 'ACTIVE' ? '10px' : '0' }}>
                                {room.status !== 'WAITING' && (
                                  <button onClick={() => handleChangeRoomStatus(room, 'WAITING')}
                                    style={{ height: '28px', padding: '0 10px', background: '#ebf3fe',
                                      color: '#3182f6', border: '1px solid #bfdbfe', borderRadius: '8px',
                                      fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                                      fontFamily: 'inherit' }}>모집 중으로</button>
                                )}
                                {room.status !== 'ACTIVE' && (
                                  <button onClick={() => handleChangeRoomStatus(room, 'ACTIVE')}
                                    style={{ height: '28px', padding: '0 10px', background: '#e8faf3',
                                      color: '#00875a', border: '1px solid #86efac', borderRadius: '8px',
                                      fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                                      fontFamily: 'inherit' }}>진행 중으로</button>
                                )}
                                {room.status !== 'COMPLETED' && (
                                  <button onClick={() => handleChangeRoomStatus(room, 'COMPLETED')}
                                    style={{ height: '28px', padding: '0 10px', background: '#f2f4f6',
                                      color: '#4e5968', border: '1px solid #e5e8eb', borderRadius: '8px',
                                      fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                                      fontFamily: 'inherit' }}>종료로</button>
                                )}
                                <button onClick={() => handleDeleteRoom(room.id)}
                                  style={{ height: '28px', padding: '0 10px', background: '#fff5f5',
                                    color: '#f04452', border: '1px solid #fecaca', borderRadius: '8px',
                                    fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                                    fontFamily: 'inherit' }}>🗑 삭제</button>
                              </div>

                              {/* 우승자 상금 지급 - ACTIVE 상태일 때만 */}
                              {room.status === 'ACTIVE' && (
                                <div style={{ background: '#fffbeb', borderRadius: '10px',
                                  padding: '12px', border: '1px solid #fde68a' }}>
                                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#92400e',
                                    marginBottom: '8px' }}>
                                    🏆 우승자 상금 지급 ({room.prize_pool.toLocaleString()}P)
                                  </div>
                                  <div style={{ display: 'flex', gap: '8px' }}>
                                    <input
                                      value={winnerUserId}
                                      onChange={e => setWinnerUserId(e.target.value)}
                                      placeholder="우승자 UUID"
                                      style={{ ...inputStyle, fontSize: '12px', padding: '7px 10px' }} />
                                    <button
                                      onClick={() => handleGivePrize(room)}
                                      disabled={givingPrize === room.id}
                                      style={{ height: '36px', padding: '0 12px', flexShrink: 0,
                                        background: givingPrize === room.id ? '#e5e8eb' : '#d97706',
                                        color: givingPrize === room.id ? '#8b95a1' : '#fff',
                                        border: 'none', borderRadius: '8px', fontSize: '12px',
                                        fontWeight: 700, cursor: givingPrize === room.id ? 'not-allowed' : 'pointer',
                                        fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
                                      {givingPrize === room.id ? '...' : '🏆 지급'}
                                    </button>
                                  </div>
                                </div>
                              )}

                              {/* 종료된 방 우승자 표시 */}
                              {room.status === 'COMPLETED' && room.winner_id && (
                                <div style={{ fontSize: '11px', color: '#8b95a1', marginTop: '6px' }}>
                                  🏆 우승자 UUID: {room.winner_id.slice(0, 8)}...
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
