'use client'
import React, { useEffect, useState } from 'react'
import { supabase, getIsAdmin } from '@/lib/supabase'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { useRouter } from 'next/navigation'
import UserNickname from '@/components/common/UserNickname'

const C = {
  navy:'#1a1c2e', navy2:'#252847', purple:'#6366f1', purpleL:'#818cf8',
  gold:'#fbbf24', bg:'#f9fafb', white:'#ffffff',
  gray1:'#f3f4f6', gray2:'#e5e7eb', gray3:'#9ca3af', gray4:'#6b7280', dark:'#111827',
  red:'#f43f5e', green:'#10b981',
}
const SHADOW = '0 2px 12px rgba(0,0,0,0.07)'
const SHADOW_MD = '0 4px 20px rgba(0,0,0,0.10)'
const UNLOCK_COST = 50
const BANNER_HEIGHT = 80

const CAT: Record<string, {bg:string;color:string;emoji:string}> = {
  '면접':       {bg:'#ede9fe',color:'#7c3aed',emoji:'🎤'},
  '내신':       {bg:'#dcfce7',color:'#16a34a',emoji:'📝'},
  '팁':         {bg:'#fef3c7',color:'#d97706',emoji:'💡'},
  '잡담':       {bg:'#f3f4f6',color:'#374151',emoji:'💬'},
  '합격후기':   {bg:'#fce7f3',color:'#be185d',emoji:'🎉'},
  '학교자랑':   {bg:'#dbeafe',color:'#1d4ed8',emoji:'🏫'},
  '오늘의질문': {bg:'#d1fae5',color:'#065f46',emoji:'❓'},
}
const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#3b82f6']

interface Comment {
  id: number; post_id: number; author_id: string|null
  parent_id: number|null; content: string; created_at: string
  profiles?: { nickname:string; role:string; total_likes:number; is_pioneer:boolean }
  replies?: Comment[]
}

export default function PostDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [post, setPost] = useState<any>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [commentText, setCommentText] = useState('')
  const [replyTo, setReplyTo] = useState<number|null>(null)
  const [replyText, setReplyText] = useState('')
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [liked, setLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [editSchool, setEditSchool] = useState('')
  const [editCategory, setEditCategory] = useState('면접')
  const [editContent, setEditContent] = useState('')
  const [isPostUnlocked, setIsPostUnlocked] = useState(false)
  const [myPoints, setMyPoints] = useState(0)
  const [unlocking, setUnlocking] = useState(false)
  const [likeLoading, setLikeLoading] = useState(false)
  const [equippedBadgesByUser, setEquippedBadgesByUser] = useState<Record<string,string[]>>({})

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUser(user)
      const adminStatus = await getIsAdmin()
      setIsAdmin(adminStatus)

      const { data } = await supabase
        .from('wiki_posts_with_likes')
        .select('*, author_profile:profiles!author_id(total_likes,is_special,is_pioneer)')
        .eq('id', params.id).single()

      if (!data) { router.push('/wiki'); return }
      setPost(data)
      setLikesCount(data.likes_count ?? 0)
      setEditSchool(data.school_name)
      setEditCategory(data.category)
      setEditContent(data.content)

      const isOwner = user?.id === data.author_id
      if (isOwner || adminStatus) {
        setIsPostUnlocked(true)
      } else if (user) {
        const { data: unlock } = await supabase
          .from('post_unlocks').select('id')
          .eq('user_id', user.id).eq('post_id', params.id).maybeSingle()
        setIsPostUnlocked(!!unlock)
        const { data: p } = await supabase
          .from('profiles').select('points').eq('id', user.id).single()
        setMyPoints(p?.points ?? 0)
      }

      if (user) {
        const { data: likeRow } = await supabase
          .from('post_likes').select('id')
          .eq('user_id', user.id).eq('post_id', params.id).maybeSingle()
        setLiked(!!likeRow)
      }

      fetchComments()
      setLoading(false)
    }
    init()
  }, [params.id])

  useEffect(() => {
    if (!post?.author_id) return
    const load = async () => {
      const { data: br } = await supabase
        .from('user_badges').select('user_id,badge_id,equipped_slot')
        .eq('user_id', post.author_id).not('equipped_slot','is',null).order('equipped_slot')
      const badges = (br??[]).map((r:any)=>r.badge_id)
      setEquippedBadgesByUser(prev=>({...prev,[post.author_id]:badges}))
    }
    void load()
  }, [post?.author_id])

  const fetchComments = async () => {
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(nickname,role,total_likes,is_pioneer)')
      .eq('post_id', params.id).is('parent_id', null)
      .order('created_at', { ascending: true })
    if (data) {
      const withReplies = await Promise.all(data.map(async (c:Comment) => {
        const { data: replies } = await supabase
          .from('comments').select('*, profiles(nickname,role,total_likes,is_pioneer)')
          .eq('parent_id', c.id).order('created_at',{ascending:true})
        return { ...c, replies: replies||[] }
      }))
      setComments(withReplies)
      const userIds = Array.from(new Set(
        withReplies.flatMap(c=>[c.author_id,...(c.replies??[]).map((r:any)=>r.author_id)]).filter(Boolean)
      )) as string[]
      if (userIds.length > 0) {
        const { data: br } = await supabase
          .from('user_badges').select('user_id,badge_id,equipped_slot')
          .in('user_id',userIds).not('equipped_slot','is',null).order('equipped_slot')
        const bm:Record<string,string[]>={}
        ;(br??[]).forEach((r:any)=>{bm[r.user_id]??=[];bm[r.user_id].push(r.badge_id)})
        setEquippedBadgesByUser(prev=>({...prev,...bm}))
      }
    }
  }

  const handleUnlock = async () => {
    if (!currentUser) { router.push('/wiki'); return }
    if (myPoints < UNLOCK_COST) {
      if (confirm(`포인트 부족 (${myPoints}P)\n충전 페이지로 이동할까요?`)) router.push('/points')
      return
    }
    if (!confirm(`${UNLOCK_COST}P로 열람할까요? (보유: ${myPoints}P)`)) return
    setUnlocking(true)
    const { error } = await supabase.rpc('unlock_post', {
      p_user_id: currentUser.id, p_post_id: Number(params.id), p_cost: UNLOCK_COST
    })
    setUnlocking(false)
    if (error) { alert('오류: '+error.message); return }
    setIsPostUnlocked(true)
    setMyPoints(p => p - UNLOCK_COST)
  }

  const handleLike = async () => {
    if (!currentUser || !post || likeLoading) return
    setLikeLoading(true)
    if (liked) {
      setLiked(false); setLikesCount(c=>Math.max(0,c-1))
      await supabase.from('post_likes').delete().eq('user_id',currentUser.id).eq('post_id',post.id)
    } else {
      setLiked(true); setLikesCount(c=>c+1)
      await supabase.from('post_likes').insert({post_id:post.id,user_id:currentUser.id}).select().maybeSingle()
    }
    setLikeLoading(false)
  }

  const handleDelete = async () => {
    if (!confirm('정말 삭제할까요?')) return
    const res = await fetchWithAuth('/api/posts/delete', {
      method: 'POST', body: JSON.stringify({ postId: post.id }),
    })
    if (!res.ok) { const e=await res.json(); alert(e.message??'삭제 실패'); return }
    router.push('/wiki')
  }

  const handleSaveEdit = async () => {
    if (!editSchool.trim()||!editContent.trim()) { alert('학교명과 내용을 입력해주세요.'); return }
    const { error } = await supabase.from('wiki_posts')
      .update({school_name:editSchool.trim(),category:editCategory,content:editContent.trim()})
      .eq('id', post.id)
    if (error) { alert('수정 실패: '+error.message); return }
    setPost((prev:any)=>prev?{...prev,school_name:editSchool,category:editCategory,content:editContent}:null)
    setEditMode(false)
  }

  const handleComment = async () => {
    if (!commentText.trim()||!currentUser) return
    await supabase.from('comments').insert({
      post_id:Number(params.id), author_id:currentUser.id, parent_id:null, content:commentText.trim()
    })
    setCommentText(''); fetchComments()
  }

  const handleReply = async (parentId:number) => {
    if (!replyText.trim()||!currentUser) return
    await supabase.from('comments').insert({
      post_id:Number(params.id), author_id:currentUser.id, parent_id:parentId, content:replyText.trim()
    })
    setReplyText(''); setReplyTo(null); fetchComments()
  }

  const handleDeleteComment = async (id:number) => {
    await supabase.from('comments').delete().eq('id',id); fetchComments()
  }

  const inputStyle: React.CSSProperties = {
    width:'100%', boxSizing:'border-box', background:C.gray1,
    border:`1.5px solid ${C.gray2}`, borderRadius:'12px', padding:'12px 14px',
    fontSize:'14px', color:C.dark, fontFamily:'inherit', outline:'none',
  }

  const RoleBadge = ({role}:{role?:string}) => {
    if (!role||role==='user') return null
    return (
      <span style={{fontSize:'10px',fontWeight:700,padding:'2px 7px',borderRadius:'99px',
        background:role==='admin'?C.navy:C.purple,color:C.white}}>
        {role==='admin'?'관리자':'부관리자'}
      </span>
    )
  }

  const CommentItem = ({c,depth=0}:{c:Comment,depth?:number}) => {
    const nick = c.profiles?.nickname??'익명'
    const date = new Date(c.created_at)
    const dateStr = `${date.getMonth()+1}/${date.getDate()} ${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`
    const isOwn = currentUser?.id===c.author_id
    const badges = c.author_id?(equippedBadgesByUser[c.author_id]??[]):[]
    return (
      <div style={{marginLeft:depth>0?'20px':'0',marginBottom:'8px'}}>
        <div style={{background:depth>0?'#f8fafc':C.gray1,borderRadius:'12px',padding:'12px 14px',
          borderLeft:depth>0?`3px solid ${C.purple}`:'none'}}>
          <div style={{display:'flex',alignItems:'center',gap:'6px',marginBottom:'6px',flexWrap:'wrap'}}>
            <div style={{width:'22px',height:'22px',borderRadius:'50%',flexShrink:0,
              background:COLORS[c.id%COLORS.length],color:C.white,fontSize:'9px',fontWeight:700,
              display:'flex',alignItems:'center',justifyContent:'center'}}>
              {nick[0].toUpperCase()}
            </div>
            <UserNickname nickname={nick} badges={badges} size="sm"/>
            <RoleBadge role={c.profiles?.role}/>
            <span style={{fontSize:'11px',color:C.gray3,marginLeft:'auto'}}>{dateStr}</span>
            {(isOwn||isAdmin)&&(
              <button onClick={()=>handleDeleteComment(c.id)}
                style={{fontSize:'11px',color:C.red,border:'none',background:'transparent',cursor:'pointer',padding:'0'}}>
                삭제
              </button>
            )}
          </div>
          <div style={{fontSize:'13px',color:'#374151',lineHeight:1.7}}>{c.content}</div>
          {depth===0&&currentUser&&(
            <button onClick={()=>setReplyTo(replyTo===c.id?null:c.id)}
              style={{fontSize:'11px',color:C.purple,border:'none',background:'transparent',
                cursor:'pointer',marginTop:'6px',padding:'0',fontWeight:600}}>
              {replyTo===c.id?'취소':'↩ 답글'}
            </button>
          )}
        </div>
        {replyTo===c.id&&(
          <div style={{display:'flex',gap:'6px',marginTop:'6px',marginLeft:'20px'}}>
            <input value={replyText} onChange={e=>setReplyText(e.target.value)}
              placeholder="답글 입력..." onKeyDown={e=>e.key==='Enter'&&handleReply(c.id)}
              style={{...inputStyle,fontSize:'13px',padding:'8px 12px',flex:1}}/>
            <button onClick={()=>handleReply(c.id)}
              style={{height:'40px',padding:'0 14px',background:C.purple,color:C.white,border:'none',
                borderRadius:'10px',fontSize:'12px',fontWeight:700,cursor:'pointer',fontFamily:'inherit',
                whiteSpace:'nowrap'}}>등록</button>
          </div>
        )}
        {c.replies?.map(r=><div key={r.id}><CommentItem c={r} depth={1}/></div>)}
      </div>
    )
  }

  if (loading) return (
    <div style={{minHeight:'100vh',background:C.bg,display:'flex',alignItems:'center',
      justifyContent:'center',fontFamily:"'Apple SD Gothic Neo',sans-serif"}}>
      <div style={{textAlign:'center'}}>
        <div style={{width:'40px',height:'40px',borderRadius:'50%',border:`3px solid ${C.gray2}`,
          borderTopColor:C.purple,margin:'0 auto 12px',animation:'spin 0.8s linear infinite'}}/>
        <div style={{fontSize:'13px',color:C.gray3}}>불러오는 중...</div>
      </div>
    </div>
  )

  if (!post) return null

  const cat = CAT[post.category]??{bg:C.gray1,color:C.gray4,emoji:'📄'}
  const authorBadges = post.author_id?(equippedBadgesByUser[post.author_id]??[]):[]

  return (
    <div style={{minHeight:'100vh',background:C.bg,fontFamily:"'Apple SD Gothic Neo',sans-serif"}}>

      {/* NAV */}
      <nav style={{background:C.white,borderBottom:`1px solid ${C.gray2}`,height:'56px',
        display:'flex',alignItems:'center',padding:'0 16px',gap:'12px',
        position:'sticky',top:`${BANNER_HEIGHT}px`,zIndex:50,
        boxShadow:'0 1px 8px rgba(0,0,0,0.04)'}}>
        <button onClick={()=>router.back()}
          style={{width:'36px',height:'36px',border:'none',background:C.gray1,
            borderRadius:'10px',cursor:'pointer',fontSize:'16px',
            display:'flex',alignItems:'center',justifyContent:'center'}}>←</button>
        <span style={{fontSize:'16px',fontWeight:900,letterSpacing:'-0.5px',flex:1,color:C.navy}}>
          Score<span style={{color:C.purple}}>Wiki</span>
        </span>
        {isAdmin&&!editMode&&(
          <div style={{display:'flex',gap:'6px'}}>
            <button onClick={()=>setEditMode(true)}
              style={{height:'32px',padding:'0 12px',background:C.gray1,border:'none',
                borderRadius:'8px',fontSize:'12px',fontWeight:600,cursor:'pointer',
                color:C.gray4,fontFamily:'inherit'}}>✏️ 수정</button>
            <button onClick={handleDelete}
              style={{height:'32px',padding:'0 12px',background:'#fff1f2',
                border:`1px solid #fecdd3`,borderRadius:'8px',fontSize:'12px',
                fontWeight:600,cursor:'pointer',color:C.red,fontFamily:'inherit'}}>🗑 삭제</button>
          </div>
        )}
      </nav>

      <div style={{maxWidth:'640px',margin:'0 auto',padding:'16px 14px 60px'}}>

        {/* 게시글 카드 */}
        <div style={{background:C.white,borderRadius:'20px',padding:'20px',
          marginBottom:'12px',boxShadow:SHADOW,border:`1px solid ${C.gray1}`}}>

          {/* 태그 */}
          <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'14px',flexWrap:'wrap'}}>
            <span style={{background:'#dbeafe',color:'#1d4ed8',fontSize:'12px',
              fontWeight:700,padding:'4px 10px',borderRadius:'8px'}}>
              {post.school_name}
            </span>
            <span style={{...{background:cat.bg,color:cat.color},fontSize:'11px',fontWeight:700,
              padding:'4px 10px',borderRadius:'99px',
              display:'flex',alignItems:'center',gap:'4px'}}>
              {cat.emoji} {post.category}
            </span>
          </div>

          {/* 본문 */}
          {!isPostUnlocked ? (
            <>
              <div style={{position:'relative',marginBottom:'16px'}}>
                <div style={{fontSize:'14px',color:C.gray3,lineHeight:1.9,whiteSpace:'pre-wrap',
                  display:'-webkit-box',WebkitLineClamp:3,WebkitBoxOrient:'vertical',overflow:'hidden'}}>
                  {post.content}
                </div>
                <div style={{position:'absolute',bottom:0,left:0,right:0,height:'48px',
                  background:'linear-gradient(transparent, white)',pointerEvents:'none'}}/>
              </div>

              {/* 잠금 CTA */}
              <div style={{borderRadius:'16px',padding:'20px',textAlign:'center',
                background:currentUser?'linear-gradient(135deg,#f5f3ff,#ede9fe)':'linear-gradient(135deg,#f0fdf4,#dcfce7)',
                border:`1px solid ${currentUser?'#ddd6fe':'#86efac'}`}}>
                {currentUser ? (
                  <>
                    <div style={{fontSize:'28px',marginBottom:'10px'}}>🔒</div>
                    <div style={{fontSize:'15px',fontWeight:800,color:C.purple,marginBottom:'4px'}}>
                      포인트로 전체 내용 열람
                    </div>
                    <div style={{fontSize:'12px',color:'#7c3aed',marginBottom:'16px'}}>
                      보유 <b>{myPoints}P</b> · 열람 비용 <b>{UNLOCK_COST}P</b>
                      {myPoints<UNLOCK_COST&&<span style={{color:C.red,marginLeft:'6px'}}>(부족)</span>}
                    </div>
                    <div style={{display:'flex',gap:'8px',justifyContent:'center'}}>
                      <button onClick={handleUnlock} disabled={unlocking}
                        style={{height:'44px',padding:'0 24px',borderRadius:'12px',
                          background:myPoints>=UNLOCK_COST?C.purple:'#e5e7eb',
                          color:myPoints>=UNLOCK_COST?C.white:C.gray3,border:'none',
                          fontSize:'14px',fontWeight:700,
                          cursor:myPoints>=UNLOCK_COST&&!unlocking?'pointer':'not-allowed',
                          fontFamily:'inherit',
                          boxShadow:myPoints>=UNLOCK_COST?'0 4px 14px rgba(99,102,241,0.4)':'none'}}>
                        {unlocking?'처리 중...':myPoints>=UNLOCK_COST?`🔓 ${UNLOCK_COST}P 열람`:'포인트 부족'}
                      </button>
                      {myPoints<UNLOCK_COST&&(
                        <button onClick={()=>router.push('/points')}
                          style={{height:'44px',padding:'0 20px',borderRadius:'12px',
                            background:C.purple,color:C.white,border:'none',
                            fontSize:'14px',fontWeight:700,cursor:'pointer',fontFamily:'inherit',
                            boxShadow:'0 4px 14px rgba(99,102,241,0.4)'}}>⚡ 충전</button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{fontSize:'28px',marginBottom:'10px'}}>🎁</div>
                    <div style={{fontSize:'15px',fontWeight:800,color:'#166534',marginBottom:'4px'}}>
                      가입하면 100P 무료!
                    </div>
                    <div style={{fontSize:'12px',color:'#16a34a',marginBottom:'16px'}}>
                      가입 즉시 100P → 족보 2개 바로 열람 가능
                    </div>
                    <button onClick={()=>router.push('/wiki')}
                      style={{height:'44px',padding:'0 28px',borderRadius:'12px',
                        background:'#16a34a',color:C.white,border:'none',
                        fontSize:'14px',fontWeight:700,cursor:'pointer',fontFamily:'inherit',
                        boxShadow:'0 4px 14px rgba(22,163,74,0.35)'}}>
                      무료 회원가입 →
                    </button>
                  </>
                )}
              </div>
            </>
          ) : editMode ? (
            <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
              <div style={{display:'flex',gap:'8px'}}>
                <input value={editSchool} onChange={e=>setEditSchool(e.target.value)}
                  placeholder="학교명" style={{...inputStyle,flex:1}}/>
                <select value={editCategory} onChange={e=>setEditCategory(e.target.value)}
                  style={{...inputStyle,width:'110px'}}>
                  {['면접','내신','팁','잡담','합격후기','학교자랑','오늘의질문'].map(c=>(
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <textarea value={editContent} onChange={e=>setEditContent(e.target.value)}
                rows={8} style={{...inputStyle,resize:'none',lineHeight:1.7}}/>
              <div style={{display:'flex',gap:'8px'}}>
                <button onClick={handleSaveEdit}
                  style={{flex:1,height:'46px',background:C.purple,color:C.white,border:'none',
                    borderRadius:'12px',fontSize:'14px',fontWeight:700,cursor:'pointer',
                    fontFamily:'inherit',boxShadow:'0 4px 12px rgba(99,102,241,0.35)'}}>저장</button>
                <button onClick={()=>setEditMode(false)}
                  style={{flex:1,height:'46px',background:C.gray1,color:C.gray4,border:'none',
                    borderRadius:'12px',fontSize:'14px',fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>취소</button>
              </div>
            </div>
          ) : (
            <div style={{fontSize:'14px',color:'#374151',lineHeight:1.9,
              whiteSpace:'pre-wrap',marginBottom:'16px',wordBreak:'break-word'}}>
              {post.content}
            </div>
          )}

          {/* 작성자 + 좋아요 */}
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',
            paddingTop:'14px',borderTop:`1px solid ${C.gray1}`,marginTop:isPostUnlocked?0:'16px'}}>
            <div style={{display:'flex',alignItems:'center',gap:'10px',cursor:'pointer'}}
              onClick={()=>post.author_id&&router.push(`/profile/${post.author_id}`)}>
              <div style={{width:'38px',height:'38px',borderRadius:'50%',flexShrink:0,
                background:COLORS[post.id%COLORS.length],color:C.white,
                fontSize:'15px',fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center'}}>
                {(post.author_nickname??'익명')[0].toUpperCase()}
              </div>
              <div>
                <div style={{display:'flex',alignItems:'center',gap:'6px',marginBottom:'2px'}}>
                  <UserNickname nickname={post.author_nickname??'익명'} badges={authorBadges} size="md"/>
                </div>
                <div style={{fontSize:'11px',color:C.gray3}}>
                  {new Date(post.created_at).toLocaleDateString('ko-KR')}
                </div>
              </div>
            </div>
            <button onClick={handleLike} disabled={likeLoading}
              style={{display:'flex',alignItems:'center',gap:'6px',height:'38px',
                padding:'0 16px',borderRadius:'99px',
                border:`1.5px solid ${liked?C.red:C.gray2}`,
                background:liked?'#fff1f2':C.white,
                color:liked?C.red:C.gray3,fontSize:'13px',fontWeight:700,
                cursor:likeLoading?'not-allowed':'pointer',fontFamily:'inherit',
                transition:'all 0.15s'}}>
              {liked?'♥':'♡'} {likesCount}
            </button>
          </div>
        </div>

        {/* 댓글 */}
        {isPostUnlocked&&(
          <div style={{background:C.white,borderRadius:'20px',padding:'20px',
            boxShadow:SHADOW,border:`1px solid ${C.gray1}`}}>
            <div style={{fontSize:'15px',fontWeight:800,color:C.navy,marginBottom:'16px'}}>
              댓글 <span style={{color:C.purple}}>{comments.length}</span>
            </div>

            {currentUser ? (
              <div style={{display:'flex',gap:'8px',marginBottom:'20px'}}>
                <input value={commentText} onChange={e=>setCommentText(e.target.value)}
                  placeholder="댓글을 입력하세요..."
                  onKeyDown={e=>e.key==='Enter'&&handleComment()}
                  style={{...inputStyle,flex:1}}/>
                <button onClick={handleComment}
                  style={{height:'46px',padding:'0 16px',background:C.purple,color:C.white,
                    border:'none',borderRadius:'12px',fontSize:'13px',fontWeight:700,
                    cursor:'pointer',fontFamily:'inherit',whiteSpace:'nowrap',
                    boxShadow:'0 3px 10px rgba(99,102,241,0.3)'}}>등록</button>
              </div>
            ) : (
              <div style={{fontSize:'13px',color:C.gray3,marginBottom:'16px',padding:'14px',
                background:C.gray1,borderRadius:'12px',textAlign:'center'}}>
                댓글을 달려면 로그인해주세요
              </div>
            )}

            {comments.length===0 ? (
              <div style={{textAlign:'center',padding:'32px',color:C.gray3,fontSize:'13px'}}>
                <div style={{fontSize:'32px',marginBottom:'8px'}}>💬</div>
                첫 댓글을 남겨보세요!
              </div>
            ) : (
              <div style={{display:'flex',flexDirection:'column',gap:'0'}}>
                {comments.map(c=><div key={c.id}><CommentItem c={c}/></div>)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
