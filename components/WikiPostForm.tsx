'use client'
import React, { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

const STORAGE_KEY = 'scorewiki_unlocked'

export default function WikiPostForm({ isOpen, onClose, onSuccess }: Props) {
  const [school, setSchool] = useState('')
  const [category, setCategory] = useState<'면접' | '내신' | '팁'>('면접')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSubmit = async () => {
    setError('')
    if (!school.trim() || !content.trim()) {
      setError('학교 이름과 내용을 입력해주세요.')
      return
    }
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()

    const { error: e } = await supabase.from('wiki_posts').insert([{
      school_name: school.trim(),
      category,
      content: content.trim(),
      likes_count: 0,
      author_id: user?.id ?? null,
    }])

    setLoading(false)
    if (e) { setError('등록 중 오류가 발생했어요.'); return }

    localStorage.setItem(STORAGE_KEY, 'true')
    setSchool(''); setContent('')
    onSuccess(); onClose()
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    boxSizing: 'border-box',
    background: '#f2f4f6',
    border: '1.5px solid #e5e8eb',
    borderRadius: '10px',
    padding: '12px 14px',
    fontSize: '14px',
    color: '#191f28',
    fontFamily: 'inherit',
    outline: 'none',
    display: 'block',
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 60,
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: '#fff',
        borderRadius: '20px 20px 0 0',
        padding: '24px 20px 36px',
        width: '100%',
        maxWidth: '480px',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}>

        <div style={{
          width: '36px', height: '4px', background: '#c7cdd4',
          borderRadius: '2px', margin: '0 auto 20px',
        }} />

        <div style={{
          fontSize: '16px', fontWeight: 800, letterSpacing: '-0.3px',
          color: '#191f28', marginBottom: '18px',
        }}>족보 등록</div>

        <div style={{ marginBottom: '14px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#8b95a1', marginBottom: '6px' }}>학교 이름</div>
          <input
            value={school}
            onChange={e => setSchool(e.target.value)}
            placeholder="예) 한성과학고"
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: '14px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#8b95a1', marginBottom: '6px' }}>카테고리</div>
          <select
            value={category}
            onChange={e => setCategory(e.target.value as any)}
            style={inputStyle}
          >
            <option value="면접">면접 질문</option>
            <option value="내신">내신 컷</option>
            <option value="팁">합격 팁</option>
          </select>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#8b95a1', marginBottom: '6px' }}>내용</div>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="면접 질문, 내신 기준, 합격 팁을 상세히 공유해주세요."
            rows={4}
            style={{ ...inputStyle, resize: 'none', lineHeight: 1.6 }}
          />
        </div>

        {error && (
          <div style={{ fontSize: '12px', color: '#f04452', marginBottom: '10px' }}>{error}</div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: '100%', height: '50px',
            background: loading ? '#e5e8eb' : '#3182f6',
            color: loading ? '#8b95a1' : '#fff',
            border: 'none', borderRadius: '12px',
            fontSize: '15px', fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
          }}>
          {loading ? '저장 중...' : '공유하고 전체 보기'}
        </button>

        <button
          onClick={onClose}
          style={{
            width: '100%', height: '40px', background: 'transparent',
            border: 'none', fontSize: '13px', color: '#8b95a1',
            cursor: 'pointer', fontFamily: 'inherit', marginTop: '4px',
            boxSizing: 'border-box',
          }}>
          취소
        </button>
      </div>
    </div>
  )
}