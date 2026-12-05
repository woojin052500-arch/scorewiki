'use client'
import React, { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { P, R, SHADOW } from '@/lib/theme'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  defaultBoard?: '입시' | '자유'
}

const BOARD_CATEGORIES = {
  입시: ['면접', '내신', '팁'],
  자유: ['잡담', '합격후기', '학교자랑', '오늘의질문'],
}

const validateContent = (text: string, board: string): string => {
  const minLen = board === '자유' ? 10 : 30
  if (text.trim().length < minLen) return `내용은 ${minLen}자 이상 입력해주세요.`
  if (/(.)\1{4,}/.test(text)) return '같은 문자를 5번 이상 반복할 수 없어요.'
  const specialChars = text.replace(/[a-zA-Z0-9ㄱ-ㅎㅏ-ㅣ가-힣\s]/g, '')
  if (specialChars.length / text.length > 0.3) return '특수문자가 너무 많아요.'
  return ''
}

export default function WikiPostForm({ isOpen, onClose, onSuccess, defaultBoard = '입시' }: Props) {
  const [board, setBoard] = useState<'입시' | '자유'>(defaultBoard)
  const [school, setSchool] = useState('')
  const [category, setCategory] = useState(BOARD_CATEGORIES[defaultBoard][0])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleBoardChange = (b: '입시' | '자유') => {
    setBoard(b)
    setCategory(BOARD_CATEGORIES[b][0])
  }

  const handleSubmit = async () => {
    setError('')
    if (!school.trim()) { setError('학교 이름을 입력해주세요.'); return }
    const contentError = validateContent(content, board)
    if (contentError) { setError(contentError); return }

    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase
      .from('profiles').select('nickname').eq('id', user?.id).single()

    const { error: e } = await supabase.from('wiki_posts').insert([{
      board,
      school_name: school.trim(),
      category,
      content: content.trim(),
      likes_count: 0,
      author_id: user?.id ?? null,
      author_nickname: profile?.nickname ?? '익명',
    }])

    setLoading(false)
    if (e) { setError('등록 중 오류가 발생했어요.'); return }
    setSchool(''); setContent('')
    onSuccess(); onClose()
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box', background: P.fill,
    border: `1px solid ${P.line}`, borderRadius: R.md, padding: '12px 13px',
    fontSize: '13.5px', color: P.ink, fontFamily: 'inherit', outline: 'none', display: 'block',
  }
  const labelStyle: React.CSSProperties = {
    fontSize: '11.5px', fontWeight: 600, color: P.sub, marginBottom: '6px',
  }

  const minLen = board === '자유' ? 10 : 30
  const charCount = content.trim().length
  const isEnough = charCount >= minLen

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(17,24,39,0.42)', zIndex: 60,
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
    }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: P.surface, borderRadius: '18px 18px 0 0', padding: '22px 20px 32px',
        width: '100%', maxWidth: '480px', boxSizing: 'border-box', boxShadow: SHADOW.pop,
      }}>

        <div style={{
          width: '36px', height: '4px', background: P.line,
          borderRadius: '2px', margin: '0 auto 18px',
        }} />
        <div style={{
          fontSize: '15px', fontWeight: 700, color: P.ink,
          letterSpacing: '-0.3px', marginBottom: '18px',
        }}>
          글 등록
        </div>

        {/* 게시판 선택 */}
        <div style={{
          display: 'flex', background: P.fillStrong, borderRadius: R.md,
          padding: '3px', gap: '3px', marginBottom: '16px',
        }}>
          {(['입시', '자유'] as const).map(b => (
            <button key={b} onClick={() => handleBoardChange(b)}
              style={{
                flex: 1, height: '36px', border: 'none', borderRadius: '7px',
                fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                background: board === b ? P.surface : 'transparent',
                color: board === b ? P.ink : P.mute,
                boxShadow: board === b ? '0 1px 2px rgba(17,24,39,0.08)' : 'none',
              }}>
              {b === '입시' ? '입시 족보' : '자유 게시판'}
            </button>
          ))}
        </div>

        {/* 학교 이름 */}
        <div style={{ marginBottom: '14px' }}>
          <div style={labelStyle}>{board === '자유' ? '제목 / 학교' : '학교 이름'}</div>
          <input value={school} onChange={e => setSchool(e.target.value)}
            placeholder={board === '자유' ? '예) 오늘 면접 후기, 한성과학고' : '예) 한성과학고'}
            style={inputStyle} />
        </div>

        {/* 카테고리 */}
        <div style={{ marginBottom: '14px' }}>
          <div style={labelStyle}>카테고리</div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {BOARD_CATEGORIES[board].map(cat => (
              <button key={cat} onClick={() => setCategory(cat)}
                style={{
                  height: '31px', padding: '0 12px', borderRadius: '8px',
                  border: `1px solid ${category === cat ? P.ink : P.line}`,
                  background: category === cat ? P.ink : P.surface,
                  color: category === cat ? '#fff' : P.sub,
                  fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                }}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 내용 */}
        <div style={{ marginBottom: '4px' }}>
          <div style={labelStyle}>내용</div>
          <textarea value={content} onChange={e => setContent(e.target.value)}
            placeholder={board === '자유' ? '자유롭게 작성해주세요. (최소 10자)' : '면접 질문, 내신 기준, 합격 팁을 상세히 공유해주세요. (최소 30자)'}
            rows={4} style={{ ...inputStyle, resize: 'none', lineHeight: 1.7 }} />
        </div>

        <div style={{
          fontSize: '11px', color: isEnough ? P.sub : P.mute,
          textAlign: 'right', marginBottom: '16px', fontVariantNumeric: 'tabular-nums',
        }}>
          {charCount}자 {isEnough ? '' : `· ${minLen - charCount}자 더 필요`}
        </div>

        {error && <div style={{ fontSize: '11.5px', color: P.danger, marginBottom: '10px' }}>{error}</div>}

        <button onClick={handleSubmit} disabled={loading}
          style={{
            width: '100%', height: '48px',
            background: loading ? P.fillStrong : P.ink,
            color: loading ? P.mute : '#fff', border: 'none', borderRadius: R.md,
            fontSize: '13.5px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit', boxSizing: 'border-box',
          }}>
          {loading ? '저장 중...' : '등록하기'}
        </button>

        <button onClick={onClose}
          style={{
            width: '100%', height: '38px', background: 'transparent', border: 'none',
            fontSize: '12.5px', color: P.mute, cursor: 'pointer', fontFamily: 'inherit',
            marginTop: '2px', boxSizing: 'border-box',
          }}>
          취소
        </button>
      </div>
    </div>
  )
}
