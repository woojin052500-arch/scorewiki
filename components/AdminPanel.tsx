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

interface Props {
  isAdmin: boolean
}

type Category = '면접' | '내신' | '팁' | '잡담' | '합격후기' | '학교자랑' | '오늘의질문'

export default function AdminPanel({ isAdmin }: Props) {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<'posts' | 'notices' | 'points'>('posts')
  const [userRole, setUserRole] = useState<UserRole>('user')

  const [posts, setPosts] = useState<WikiPost[]>([])
  const [postsLoading, setPostsLoading] = useState(false)
  const [editPost, setEditPost] = useState<WikiPost | null>(null)
  const [editContent, setEditContent] = useState('')
  const [editSchool, setEditSchool] = useState('')
  const [editCategory, setEditCategory] = useState<Category>('면접')

  const [notices, setNotices] = useState<Notice[]>([])
  const [noticeTitle, setNoticeTitle] = useState('')
  const [noticeContent, setNoticeContent] = useState('')
  const [editNotice, setEditNotice] = useState<Notice | null>(null)

  const [pointUserId, setPointUserId] = useState('')
  const [pointAmount, setPointAmount] = useState('')
  const [pointDesc, setPointDesc] = useState('')
  const [pointLoading, setPointLoading] = useState(false)

  useEffect(() => {
    getUserRole().then(setUserRole)
  }, [])

  if (!isAdmin) return null

  const fetchPosts = async () => {
    setPostsLoading(true)
    const { data } = await supabase
      .from('wiki_posts')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setPosts(data)
    setPostsLoading(false)
  }

  const fetchNotices = async () => {
    const { data } = await supabase
      .from('notices')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setNotices(data)
  }

  const handleOpen = () => {
    setOpen(true)
    fetchPosts()
    if (canManageNotices(userRole)) fetchNotices()
  }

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
    const { error } = await supabase
      .from('wiki_posts')
      .update({ school_name: editSchool.trim(), category: editCategory, content: editContent.trim() })
      .eq('id', editPost.id)
    if (error) { alert('수정 실패: ' + error.message); return }
    setPosts(prev => prev.map(p => p.id === editPost.id
      ? { ...p, school_name: editSchool, category: editCategory, content: editContent } : p))
    setEditPost(null)
  }

  const handleAddNotice = async () => {
    if (!canManageNotices(userRole)) return
    if (!noticeTitle.trim() || !noticeContent.trim()) { alert('제목과 내용을 입력해주세요.'); return }
    await supabase.from('notices').insert({ title: noticeTitle.trim(), content: noticeContent.trim(), is_active: true })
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
    await supabase.from('notices').update({ title: editNotice.title, content: editNotice.content }).eq('id', editNotice.id)
    setEditNotice(null)
    fetchNotices()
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

  const inputStyle: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box', background: '#f2f4f6',
    border: '1.5px solid #e5e8eb', borderRadius: '10px', padding: '10px 12px',
    fontSize: '13px', color: '#191f28', fontFamily: 'inherit', outline: 'none',
  }

  const roleBadge = userRole === 'admin'
    ? { label: '최고관리자', bg: '#191f28', color: '#fff' }
    : { label: '부관리자', bg: '#8b5cf6', color: '#fff' }

  const ALL_CATEGORIES: Category[] = ['면접', '내신', '팁', '잡담', '합격후기', '학교자랑', '오늘의질문']

  return (
    <>
      <button onClick={handleOpen}
        style={{ position: 'fixed', bottom: '88px', right: '24px', height: '44px',
          padding: '0 18px', background: '#191f28', color: '#fff', border: 'none',
          borderRadius: '12px', fontSize: '13px', fontWeight: 700, cursor: 'pointer',
          fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(0,0,0,0.2)', zIndex: 40,
          display: 'flex', alignItems: 'center', gap: '6px' }}>
        ⚙️ 관리자
      </button>

      {open && (
        <div onClick={() => setOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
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
              <div style={{ display: 'flex', gap: '4px' }}>
                <button onClick={() => setTab('posts')}
                  style={{ padding: '8px 16px', fontSize: '13px',
                    fontWeight: tab === 'posts' ? 700 : 500,
                    color: tab === 'posts' ? '#3182f6' : '#8b95a1',
                    border: 'none', background: 'transparent', cursor: 'pointer',
                    fontFamily: 'inherit',
                    borderBottom: `2px solid ${tab === 'posts' ? '#3182f6' : 'transparent'}`,
                    marginBottom: '-1px' }}>
                  📝 게시글 관리
                </button>
                {canManageNotices(userRole) && (
                  <button onClick={() => setTab('notices')}
                    style={{ padding: '8px 16px', fontSize: '13px',
                      fontWeight: tab === 'notices' ? 700 : 500,
                      color: tab === 'notices' ? '#3182f6' : '#8b95a1',
                      border: 'none', background: 'transparent', cursor: 'pointer',
                      fontFamily: 'inherit',
                      borderBottom: `2px solid ${tab === 'notices' ? '#3182f6' : 'transparent'}`,
                      marginBottom: '-1px' }}>
                    📢 공지 관리
                  </button>
                )}
                {canManageNotices(userRole) && (
                  <button onClick={() => setTab('points')}
                    style={{ padding: '8px 16px', fontSize: '13px',
                      fontWeight: tab === 'points' ? 700 : 500,
                      color: tab === 'points' ? '#3182f6' : '#8b95a1',
                      border: 'none', background: 'transparent', cursor: 'pointer',
                      fontFamily: 'inherit',
                      borderBottom: `2px solid ${tab === 'points' ? '#3182f6' : 'transparent'}`,
                      marginBottom: '-1px' }}>
                    ⚡ 포인트 지급
                  </button>
                )}
              </div>
            </div>

            {/* 콘텐츠 */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>

              {/* 게시글 관리 */}
              {tab === 'posts' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {postsLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#8b95a1' }}>로딩 중...</div>
                  ) : posts.map(post => (
                    <div key={post.id} style={{ border: '1px solid #e5e8eb', borderRadius: '12px', padding: '14px' }}>
                      {editPost?.id === post.id ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <input value={editSchool} onChange={e => setEditSchool(e.target.value)}
                              placeholder="학교명" style={{ ...inputStyle, flex: 1 }} />
                            <select value={editCategory}
                              onChange={e => setEditCategory(e.target.value as Category)}
                              style={{ ...inputStyle, width: '110px' }}>
                              {ALL_CATEGORIES.map(c => (
                                <option key={c} value={c}>{c}</option>
                              ))}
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

              {/* 공지 관리 */}
              {tab === 'notices' && canManageNotices(userRole) && (
                <div>
                  <div style={{ background: '#f8f9fa', borderRadius: '12px', padding: '16px', marginBottom: '16px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28', marginBottom: '10px' }}>새 공지 등록</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <input value={noticeTitle} onChange={e => setNoticeTitle(e.target.value)}
                        placeholder="공지 제목" style={inputStyle} />
                      <textarea value={noticeContent} onChange={e => setNoticeContent(e.target.value)}
                        placeholder="공지 내용" rows={3}
                        style={{ ...inputStyle, resize: 'none', lineHeight: 1.6 }} />
                      <button onClick={handleAddNotice}
                        style={{ height: '40px', background: '#3182f6', color: '#fff',
                          border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: 700,
                          cursor: 'pointer', fontFamily: 'inherit' }}>
                        📢 공지 등록
                      </button>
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
                            <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.6, marginBottom: '10px' }}>
                              {notice.content}
                            </div>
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

              {/* 포인트 지급 */}
              {tab === 'points' && canManageNotices(userRole) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ background: '#f0f7ff', borderRadius: '12px', padding: '14px',
                    border: '1px solid #bfdbfe' }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#1e40af', marginBottom: '4px' }}>
                      ⚡ 포인트 수동 지급
                    </div>
                    <div style={{ fontSize: '12px', color: '#3b82f6' }}>
                      유저 UUID는 Supabase → Authentication → Users에서 확인하거나,
                      프로필 URL 마지막 부분이에요.
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#8b95a1', marginBottom: '6px' }}>
                      유저 UUID
                    </div>
                    <input value={pointUserId} onChange={e => setPointUserId(e.target.value)}
                      placeholder="예) 2dfd8ee8-ebfe-4d70-91c7-a72b757c66c5"
                      style={inputStyle} />
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#8b95a1', marginBottom: '6px' }}>
                      지급 포인트
                    </div>
                    <input value={pointAmount} onChange={e => setPointAmount(e.target.value)}
                      type="number" placeholder="예) 500"
                      style={inputStyle} />
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#8b95a1', marginBottom: '6px' }}>
                      지급 사유
                    </div>
                    <input value={pointDesc} onChange={e => setPointDesc(e.target.value)}
                      placeholder="예) 1만원 입금 확인 (2026.03.25)"
                      style={inputStyle} />
                  </div>

                  <button onClick={handleGrantPoints} disabled={pointLoading}
                    style={{ height: '48px', background: pointLoading ? '#e5e8eb' : '#3182f6',
                      color: pointLoading ? '#8b95a1' : '#fff', border: 'none',
                      borderRadius: '12px', fontSize: '14px', fontWeight: 700,
                      cursor: pointLoading ? 'not-allowed' : 'pointer',
                      fontFamily: 'inherit', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', gap: '6px' }}>
                    {pointLoading ? '처리 중...' : '⚡ 포인트 지급하기'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}