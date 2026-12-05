'use client'
import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import AvatarRenderer, { AvatarConfig, DEFAULT_AVATAR } from '@/components/avatar/AvatarRenderer'
import { getBadgeMeta } from '@/constants/badgeList'

const BANNER_HEIGHT = 0 // 상단 고정 배너 없음 (누적 결제액 바 제거)

interface Profile {
  id: string
  nickname: string
  points: number
  role: string
  created_at: string
}

interface UserBadge {
  badge_id: string
  equipped_slot: 1 | 2 | null
}

export default function ProfilePage() {
  const router = useRouter()
  const params = useParams()
  const userId = params?.id as string

  const [profile, setProfile] = useState<Profile | null>(null)
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>(DEFAULT_AVATAR)
  const [nameColor, setNameColor] = useState('#191f28')
  const [frameStyle, setFrameStyle] = useState<'classic' | 'gold' | 'neon'>('classic')
  const [frameColor, setFrameColor] = useState('#ffffff')
  const [bgValue, setBgValue] = useState('#f2f4f6')
  const [badges, setBadges] = useState<UserBadge[]>([])
  const [posts, setPosts] = useState<any[]>([])
  const [isOwner, setIsOwner] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return
    fetchAll()
  }, [userId])

  const fetchAll = async () => {
    setLoading(true)

    // Check if viewer is the profile owner
    const { data: { user } } = await supabase.auth.getUser()
    setIsOwner(user?.id === userId)

    // Fetch profile
    const { data: prof } = await supabase
      .from('profiles').select('*').eq('id', userId).single()
    if (prof) setProfile(prof)

    // Fetch avatar customization
    const { data: custom } = await supabase
      .from('profile_customization').select('*').eq('user_id', userId).maybeSingle()
    if (custom) {
      setNameColor(custom.name_color ?? '#191f28')
      setFrameStyle(custom.frame_style ?? 'classic')
      setFrameColor(custom.frame_color ?? '#ffffff')
      setBgValue(custom.bg_value ?? '#f2f4f6')
      setAvatarConfig({
        bg_type: custom.bg_type ?? 'solid',
        bg_value: custom.bg_value ?? '#c8f0e8',
        bg_object: custom.bg_object ?? 'none',
        skin_color: custom.skin_color ?? '#FDDBB4',
        face_shape: custom.face_shape ?? 'round',
        hair_style: custom.hair_style ?? 'long',
        hair_color: custom.hair_color ?? '#1a1a1a',
        hair_highlight: custom.hair_highlight ?? '#C8935A',
        eye_style: custom.eye_style ?? 'default',
        eye_color: custom.eye_color ?? '#3D2B1F',
        eyeshadow_color: custom.eyeshadow_color ?? '#C084A0',
        eyebrow_style: custom.eyebrow_style ?? 'default',
        mouth_style: custom.mouth_style ?? 'smile',
        lip_color: custom.lip_color ?? '#D4617A',
        outfit_top: custom.outfit_top ?? 'basic',
        outfit_color: custom.outfit_color ?? '#3182f6',
        accessory: custom.accessory ?? 'none',
        accessory_color: custom.accessory_color ?? '#ffd700',
        blush_color: custom.blush_color ?? '#F4A0B0',
      })
    }

    // Fetch equipped badges
    const { data: userBadges } = await supabase
      .from('user_badges').select('badge_id, equipped_slot')
      .eq('user_id', userId)
      .not('equipped_slot', 'is', null)
      .order('equipped_slot')
    if (userBadges) setBadges(userBadges)

    // Fetch recent posts
    const { data: userPosts } = await supabase
      .from('wiki_posts').select('id, school_name, category, content, likes_count, created_at')
      .eq('author_id', userId)
      .order('created_at', { ascending: false })
      .limit(6)
    if (userPosts) setPosts(userPosts)

    setLoading(false)
  }

  const equippedBadges = badges
    .sort((a, b) => (a.equipped_slot ?? 0) - (b.equipped_slot ?? 0))
    .map(b => b.badge_id)

  const avatarFrameStyle: CSSProperties = frameStyle === 'gold'
    ? {
        border: '4px solid #fff',
        boxShadow: `0 10px 30px rgba(245,158,11,0.28), 0 0 0 4px ${frameColor}`,
      }
    : frameStyle === 'neon'
      ? {
          border: '3px solid #eff6ff',
          boxShadow: `0 0 0 3px ${frameColor}, 0 0 24px ${frameColor}88`,
        }
      : {
          border: '3px solid #fff',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>
        <div style={{ fontSize: '14px', color: '#8b95a1' }}>로딩 중...</div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>
        <div style={{ fontSize: '14px', color: '#8b95a1' }}>존재하지 않는 프로필이에요.</div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif", color: '#191f28' }}>

      {/* NAV */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px',
        position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: '1px solid #e5e8eb',
            borderRadius: '8px', background: '#fff', cursor: 'pointer', fontSize: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
        <span style={{ fontSize: '16px', fontWeight: 800, flex: 1 }}>
          Score<span style={{ color: '#3182f6' }}>Wiki</span>
        </span>
        {isOwner && (
          <button onClick={() => router.push('/profile/customize')}
            style={{ height: '32px', padding: '0 14px', borderRadius: '8px', border: '1px solid #e5e8eb',
              background: '#fff', color: '#191f28', fontSize: '12px', fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit' }}>
            아바타 편집
          </button>
        )}
      </nav>

      <div style={{ maxWidth: '480px', margin: '0 auto', padding: '0 0 60px' }}>

        {/* ── 프로필 헤더 카드 ── */}
        <div style={{ background: '#fff', borderBottom: '1px solid #e5e8eb',
          padding: '32px 24px 28px', textAlign: 'center' }}>

          {/* 아바타 */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
            <div style={{ borderRadius: '20px', overflow: 'hidden',
              ...avatarFrameStyle,
              outline: '1px solid #e5e8eb' }}>
              <AvatarRenderer config={avatarConfig} size={180} showBg />
            </div>
          </div>

          {/* 닉네임 + 배지 */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <span style={{
              fontSize: '22px', fontWeight: 900, letterSpacing: '-0.5px',
              color: nameColor === 'linear' ? 'transparent' : nameColor,
              background: nameColor === 'linear'
                ? 'linear-gradient(90deg,#f43f5e,#f59e0b,#3b82f6,#8b5cf6)'
                : 'none',
              WebkitBackgroundClip: nameColor === 'linear' ? 'text' : 'initial',
              WebkitTextFillColor: nameColor === 'linear' ? 'transparent' : 'initial',
            }}>
              {profile.nickname}
            </span>
            {equippedBadges.map(badgeId => (
              <span key={badgeId} style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: getBadgeMeta(badgeId)?.chipBackground ?? '#0f172a',
                color: getBadgeMeta(badgeId)?.chipColor ?? '#fff',
                fontSize: '10px',
                fontWeight: 800,
                letterSpacing: '0.03em',
                padding: '4px 9px',
                borderRadius: '999px',
                boxShadow: '0 6px 14px rgba(15,23,42,0.12)',
              }}>
                <span>{getBadgeMeta(badgeId)?.icon ?? '🏷️'}</span>
                <span>{getBadgeMeta(badgeId)?.label ?? badgeId}</span>
              </span>
            ))}
          </div>

          {/* 역할 표시 */}
          {profile.role === 'admin' && (
            <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 10px',
              borderRadius: '99px', background: '#191f28', color: '#fff',
              display: 'inline-block', marginBottom: '12px' }}>ADMIN</span>
          )}

          {/* 포인트 & 가입일 */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '12px' }}>
            <div style={{ textAlign: 'center', padding: '10px 20px', borderRadius: '12px',
              background: '#f8fafc', border: '1px solid #e5e8eb' }}>
              <div style={{ fontSize: '11px', color: '#8b95a1', marginBottom: '3px' }}>포인트</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: '#3182f6' }}>
                {profile.points.toLocaleString()}P
              </div>
            </div>
            <div style={{ textAlign: 'center', padding: '10px 20px', borderRadius: '12px',
              background: '#f8fafc', border: '1px solid #e5e8eb' }}>
              <div style={{ fontSize: '11px', color: '#8b95a1', marginBottom: '3px' }}>게시글</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: '#191f28' }}>
                {posts.length}
              </div>
            </div>
            <div style={{ textAlign: 'center', padding: '10px 20px', borderRadius: '12px',
              background: '#f8fafc', border: '1px solid #e5e8eb' }}>
              <div style={{ fontSize: '11px', color: '#8b95a1', marginBottom: '3px' }}>가입일</div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#191f28' }}>
                {new Date(profile.created_at).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}
              </div>
            </div>
          </div>

          {/* 내 프로필이면 편집 버튼 */}
          {isOwner && (
            <div style={{ display: 'flex', gap: '8px', marginTop: '16px', justifyContent: 'center' }}>
              <button onClick={() => router.push('/profile/customize')}
                style={{ height: '38px', padding: '0 20px', borderRadius: '10px',
                  border: '1px solid #191f28', background: '#191f28', color: '#fff',
                  fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                아바타 꾸미기
              </button>
              <button onClick={() => router.push('/shop/badges')}
                style={{ height: '38px', padding: '0 20px', borderRadius: '10px',
                  border: '1px solid #e5e8eb', background: '#fff', color: '#191f28',
                  fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                프로필 꾸미기
              </button>
              <button onClick={() => router.push('/shop')}
                style={{ height: '38px', padding: '0 20px', borderRadius: '10px',
                  border: '1px solid #3182f6', background: '#eff6ff', color: '#1d4ed8',
                  fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                포인트 상점
              </button>
            </div>
          )}
        </div>

        {/* ── 배지 목록 ── */}
        {equippedBadges.length > 0 && (
          <div style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', padding: '16px 20px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
              letterSpacing: '0.06em', marginBottom: '10px' }}>장착 배지</div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {equippedBadges.map(badgeId => (
                <span key={badgeId} style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px',
                  background: getBadgeMeta(badgeId)?.chipBackground ?? '#0f172a',
                  color: getBadgeMeta(badgeId)?.chipColor ?? '#fff',
                  fontSize: '12px', fontWeight: 800, letterSpacing: '0.03em',
                  padding: '7px 14px', borderRadius: '999px',
                }}>
                  <span>{getBadgeMeta(badgeId)?.icon ?? '🏷️'}</span>
                  <span>{getBadgeMeta(badgeId)?.label ?? badgeId}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ── 최근 게시글 ── */}
        <div style={{ padding: '20px 16px' }}>
          <div style={{ fontSize: '13px', fontWeight: 800, color: '#191f28',
            marginBottom: '12px' }}>
            최근 게시글
          </div>
          {posts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px',
              color: '#8b95a1', fontSize: '13px',
              background: '#fff', borderRadius: '12px', border: '1px solid #e5e8eb' }}>
              아직 게시글이 없어요
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {posts.map(post => (
                <div key={post.id}
                  onClick={() => router.push(`/wiki/${post.id}`)}
                  style={{ background: '#fff', border: '1px solid #e5e8eb',
                    borderRadius: '12px', padding: '14px 16px', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#1e40af',
                      background: '#ebf3fe', padding: '2px 8px', borderRadius: '6px' }}>
                      {post.school_name}
                    </span>
                    <span style={{ fontSize: '11px', color: '#8b95a1' }}>{post.category}</span>
                    <span style={{ marginLeft: 'auto', fontSize: '11px', color: '#8b95a1' }}>
                      {new Date(post.created_at).toLocaleDateString('ko-KR')}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.6,
                    display: '-webkit-box', WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {post.content}
                  </div>
                  <div style={{ fontSize: '11px', color: '#8b95a1', marginTop: '6px' }}>
                    좋아요 {post.likes_count ?? 0}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
