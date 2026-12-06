'use client'
import React, { useEffect, useState } from 'react'
import { ArrowLeft, Heart, Lock, Pencil, Trash2 } from 'lucide-react'
import { supabase, getIsAdmin } from '@/lib/supabase'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { useRouter } from 'next/navigation'
import UserNickname from '@/components/common/UserNickname'
import { P, R, FONT } from '@/lib/theme'

const UNLOCK_COST = 50
// 상단 고정 배너 없음 (누적 결제액 바 제거)
const BANNER_HEIGHT = 0

interface Comment {
  id: number; post_id: number; author_id: string|null
  parent_id: number|null; content: string; created_at: string
  profiles?: { nickname:string; role:string; total_likes:number; is_pioneer:boolean }
  replies?: Comment[]
}

const cardStyle: React.CSSProperties = {
  background: P.surface,
  border: `1px solid ${P.line}`,
  borderRadius: '16px',
  padding: '20px',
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
      // 무료 게시판(자유) 글은 비로그인·미열람 상태에서도 본문을 바로 보여준다.
      const isFreePost = data.board === '자유'
      if (isOwner || adminStatus || isFreePost) {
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
    width:'100%', boxSizing:'border-box', background:P.fill,
    border:`1px solid ${P.line}`, borderRadius:R.md, padding:'12px 13px',
    fontSize:'13.5px', color:P.ink, fontFamily:'inherit', outline:'none',
  }

  const RoleBadge = ({role}:{role?:string}) => {
    if (!role||role==='user') return null
    return (
      <span style={{
        fontSize:'9.5px',fontWeight:700,padding:'2px 6px',borderRadius:'99px',
        background:role==='admin'?P.ink:P.fillStrong,color:role==='admin'?'#fff':P.sub,
        border:role==='admin'?'none':`1px solid ${P.line}`,
      }}>
        {role==='admin'?'관리자':'부관리자'}
      </span>
    )
  }

  const CommentItem = ({c,depth=0}:{c:Comment,depth?:number}) => {
    const nick = c.profiles?.nickname??'익명'
    const date = new Date(c.created_at)
    const dateStr = `${date.getMonth()+1}.${date.getDate()} ${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`
    const isOwn = currentUser?.id===c.author_id
    const badges = c.author_id?(equippedBadgesByUser[c.author_id]??[]):[]
    return (
      <div style={{marginLeft:depth>0?'18px':'0',marginTop:'12px'}}>
        <div style={{
          background:depth>0?P.surface:P.fill,
          borderRadius:'12px',padding:'13px 14px',
          border:depth>0?`1px solid ${P.line}`:'none',
        }}>
          <div style={{display:'flex',alignItems:'center',gap:'7px',marginBottom:'7px',flexWrap:'wrap'}}>
            <div style={{
              width:'22px',height:'22px',borderRadius:'50%',flexShrink:0,
              background:depth>0?P.fill:P.surface,
              color:P.sub,fontSize:'9.5px',fontWeight:700,
              display:'flex',alignItems:'center',justifyContent:'center',
            }}>
              {nick[0]?.toUpperCase()}
            </div>
            <UserNickname nickname={nick} badges={badges} size="sm"/>
            <RoleBadge role={c.profiles?.role}/>
            <span style={{
              fontSize:'10.5px',color:P.mute,marginLeft:'auto',
              fontVariantNumeric:'tabular-nums',
            }}>{dateStr}</span>
            {(isOwn||isAdmin)&&(
              <button onClick={()=>handleDeleteComment(c.id)}
                style={{
                  fontSize:'10.5px',color:P.mute,border:'none',background:'transparent',
                  cursor:'pointer',padding:'0',
                }}>
                삭제
              </button>
            )}
          </div>
          <div style={{fontSize:'13px',color:P.body,lineHeight:1.7}}>{c.content}</div>
          {depth===0&&currentUser&&(
            <button onClick={()=>setReplyTo(replyTo===c.id?null:c.id)}
              style={{
                fontSize:'11px',color:P.sub,border:'none',background:'transparent',
                cursor:'pointer',marginTop:'7px',padding:'0',fontWeight:600,
              }}>
              {replyTo===c.id?'취소':'답글'}
            </button>
          )}
        </div>
        {replyTo===c.id&&(
          <div style={{display:'flex',gap:'6px',marginTop:'8px',marginLeft:'18px'}}>
            <input value={replyText} onChange={e=>setReplyText(e.target.value)}
              placeholder="답글 입력"
              onKeyDown={e=>e.key==='Enter'&&handleReply(c.id)}
              style={{...inputStyle,fontSize:'12.5px',padding:'9px 11px',flex:1}}/>
            <button onClick={()=>handleReply(c.id)}
              style={{
                height:'38px',padding:'0 14px',background:P.ink,color:'#fff',border:'none',
                borderRadius:'8px',fontSize:'12px',fontWeight:700,cursor:'pointer',
                fontFamily:'inherit',whiteSpace:'nowrap',
              }}>등록</button>
          </div>
        )}
        {c.replies?.map(r=><div key={r.id}><CommentItem c={r} depth={1}/></div>)}
      </div>
    )
  }

  if (loading) return (
    <div style={{
      minHeight:'100vh',background:P.bg,display:'flex',alignItems:'center',
      justifyContent:'center',fontFamily:FONT,
    }}>
      <div style={{textAlign:'center'}}>
        <div style={{
          width:'26px',height:'26px',borderRadius:'50%',
          border:`2px solid ${P.line}`, borderTopColor:P.ink,
          margin:'0 auto 12px',animation:'spin 0.8s linear infinite',
        }}/>
        <div style={{fontSize:'12px',color:P.mute}}>불러오는 중</div>
      </div>
    </div>
  )

  if (!post) return null

  const authorBadges = post.author_id?(equippedBadgesByUser[post.author_id]??[]):[]

  return (
    <div style={{minHeight:'100vh',background:P.bg,fontFamily:FONT}}>

      {/* NAV */}
      <nav style={{
        background:'rgba(255,255,255,0.94)',backdropFilter:'blur(10px)',
        WebkitBackdropFilter:'blur(10px)',
        borderBottom:`1px solid ${P.line}`,height:'56px',
        display:'flex',alignItems:'center',padding:'0 16px',gap:'10px',
        position:'sticky',top:`${BANNER_HEIGHT}px`,zIndex:50,
      }}>
        <div style={{maxWidth:'560px',margin:'0 auto',width:'100%',display:'flex',alignItems:'center',gap:'10px'}}>
          <button onClick={()=>router.back()}
            aria-label="뒤로"
            style={{
              width:'32px',height:'32px',border:'none',background:'transparent',
              borderRadius:R.sm,cursor:'pointer',color:P.body,
              display:'flex',alignItems:'center',justifyContent:'center',
            }}>
            <ArrowLeft size={18} strokeWidth={1.8}/>
          </button>
          <span
            onClick={()=>router.push('/')}
            style={{
              fontSize:'16px',fontWeight:800,letterSpacing:'-0.6px',flex:1,
              color:P.ink,cursor:'pointer',
            }}>
            Score<span style={{color:P.faint,fontWeight:700}}>Wiki</span>
          </span>
          {isAdmin&&!editMode&&(
            <div style={{display:'flex',gap:'4px'}}>
              <button onClick={()=>setEditMode(true)}
                style={{
                  display:'flex',alignItems:'center',gap:'4px',
                  height:'30px',padding:'0 10px',background:P.surface,
                  border:`1px solid ${P.line}`,borderRadius:'7px',
                  fontSize:'11.5px',fontWeight:600,cursor:'pointer',
                  color:P.sub,fontFamily:'inherit',
                }}>
                <Pencil size={12} strokeWidth={1.8}/>수정
              </button>
              <button onClick={handleDelete}
                style={{
                  display:'flex',alignItems:'center',gap:'4px',
                  height:'30px',padding:'0 10px',background:P.surface,
                  border:`1px solid ${P.line}`,borderRadius:'7px',
                  fontSize:'11.5px',fontWeight:600,cursor:'pointer',
                  color:P.danger,fontFamily:'inherit',
                }}>
                <Trash2 size={12} strokeWidth={1.8}/>삭제
              </button>
            </div>
          )}
        </div>
      </nav>

      <div style={{maxWidth:'560px',margin:'0 auto',padding:'20px 16px 64px'}}>

        {/* 게시글 카드 */}
        <article style={{...cardStyle,marginBottom:'12px'}}>

          {/* 태그 */}
          <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'16px',flexWrap:'wrap'}}>
            <span style={{fontSize:'13px',fontWeight:700,color:P.ink}}>{post.school_name}</span>
            <span style={{fontSize:'11px',color:P.faint}}>·</span>
            <span style={{fontSize:'12px',color:P.mute}}>{post.category}</span>
            <div style={{flex:1}}/>
            <span style={{
              fontSize:'11px',color:P.mute,fontVariantNumeric:'tabular-nums',
            }}>
              {new Date(post.created_at).toLocaleDateString('ko-KR')}
            </span>
          </div>

          {/* 본문 */}
          {!isPostUnlocked ? (
            <>
              <div style={{marginBottom:'18px'}}>
                <div style={{
                  fontSize:'13.5px',color:P.sub,lineHeight:1.9,whiteSpace:'pre-wrap',
                  display:'-webkit-box',WebkitLineClamp:3,WebkitBoxOrient:'vertical',overflow:'hidden',
                  wordBreak:'keep-all',overflowWrap:'break-word',
                }}>
                  {post.content}
                </div>
              </div>

              {/* 잠금 CTA */}
              <div style={{
                borderRadius:'12px',padding:'22px 20px',textAlign:'center',
                background:P.fill, border:`1px solid ${P.line}`,
              }}>
                {currentUser ? (
                  <>
                    <Lock size={18} strokeWidth={1.6} color={P.sub} style={{marginBottom:'10px'}}/>
                    <div style={{fontSize:'14px',fontWeight:700,color:P.ink,marginBottom:'4px'}}>
                      포인트로 전체 내용 열람
                    </div>
                    <div style={{
                      fontSize:'12px',color:P.mute,marginBottom:'16px',
                      fontVariantNumeric:'tabular-nums',
                    }}>
                      보유 <b style={{color:P.body,fontWeight:700}}>{myPoints}P</b> · 열람 비용 <b style={{color:P.body,fontWeight:700}}>{UNLOCK_COST}P</b>
                      {myPoints<UNLOCK_COST&&<span style={{color:P.danger,marginLeft:'6px'}}>(부족)</span>}
                    </div>
                    <div style={{display:'flex',gap:'8px',justifyContent:'center'}}>
                      <button onClick={handleUnlock} disabled={unlocking}
                        style={{
                          height:'42px',padding:'0 22px',borderRadius:R.md,
                          background:myPoints>=UNLOCK_COST?P.ink:P.fillStrong,
                          color:myPoints>=UNLOCK_COST?'#fff':P.mute,border:'none',
                          fontSize:'13px',fontWeight:700,
                          cursor:myPoints>=UNLOCK_COST&&!unlocking?'pointer':'not-allowed',
                          fontFamily:'inherit',
                        }}>
                        {unlocking?'처리 중...':myPoints>=UNLOCK_COST?`${UNLOCK_COST}P로 열람`:'포인트 부족'}
                      </button>
                      {myPoints<UNLOCK_COST&&(
                        <button onClick={()=>router.push('/points')}
                          style={{
                            height:'42px',padding:'0 18px',borderRadius:R.md,
                            background:P.surface,color:P.body,border:`1px solid ${P.line}`,
                            fontSize:'13px',fontWeight:700,cursor:'pointer',fontFamily:'inherit',
                          }}>충전</button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{fontSize:'14px',fontWeight:700,color:P.ink,marginBottom:'4px'}}>
                      가입하면 100P 무료
                    </div>
                    <div style={{fontSize:'12px',color:P.mute,marginBottom:'16px'}}>
                      가입 즉시 100P로 족보 2개를 바로 열람할 수 있어요
                    </div>
                    <button onClick={()=>router.push('/wiki')}
                      style={{
                        height:'42px',padding:'0 24px',borderRadius:R.md,
                        background:P.ink,color:'#fff',border:'none',
                        fontSize:'13px',fontWeight:700,cursor:'pointer',fontFamily:'inherit',
                      }}>
                      무료 회원가입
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
                  style={{
                    flex:1,height:'44px',background:P.ink,color:'#fff',border:'none',
                    borderRadius:R.md,fontSize:'13px',fontWeight:700,cursor:'pointer',
                    fontFamily:'inherit',
                  }}>저장</button>
                <button onClick={()=>setEditMode(false)}
                  style={{
                    flex:1,height:'44px',background:P.surface,color:P.sub,
                    border:`1px solid ${P.line}`,
                    borderRadius:R.md,fontSize:'13px',fontWeight:600,cursor:'pointer',fontFamily:'inherit',
                  }}>취소</button>
              </div>
            </div>
          ) : (
            <div style={{
              fontSize:'13.5px',color:P.body,lineHeight:1.9,
              whiteSpace:'pre-wrap',marginBottom:'20px',
              wordBreak:'keep-all',overflowWrap:'break-word',
            }}>
              {post.content}
            </div>
          )}

          {/* 작성자 + 좋아요 */}
          <div style={{
            display:'flex',alignItems:'center',justifyContent:'space-between',
            paddingTop:'16px',borderTop:`1px solid ${P.hairline}`,marginTop:isPostUnlocked?0:'18px',
          }}>
            <div style={{display:'flex',alignItems:'center',gap:'10px',cursor:'pointer'}}
              onClick={()=>post.author_id&&router.push(`/profile/${post.author_id}`)}>
              <div style={{
                width:'34px',height:'34px',borderRadius:'50%',flexShrink:0,
                background:P.fill,color:P.sub,
                fontSize:'13px',fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',
              }}>
                {(post.author_nickname??'익명')[0].toUpperCase()}
              </div>
              <div>
                <div style={{display:'flex',alignItems:'center',gap:'6px',marginBottom:'2px'}}>
                  <UserNickname nickname={post.author_nickname??'익명'} badges={authorBadges} size="md"/>
                </div>
                <div style={{fontSize:'10.5px',color:P.mute}}>
                  {new Date(post.created_at).toLocaleDateString('ko-KR')}
                </div>
              </div>
            </div>
            <button onClick={handleLike} disabled={likeLoading}
              style={{
                display:'flex',alignItems:'center',gap:'5px',height:'34px',
                padding:'0 14px',borderRadius:'99px',
                border:`1px solid ${liked?P.ink:P.line}`,
                background:P.surface,
                color:liked?P.ink:P.mute,fontSize:'12px',fontWeight:600,
                cursor:likeLoading?'not-allowed':'pointer',fontFamily:'inherit',
                fontVariantNumeric:'tabular-nums',
              }}>
              <Heart size={13} strokeWidth={1.8} fill={liked?'currentColor':'none'}/>
              {likesCount}
            </button>
          </div>
        </article>

        {/* 목록으로 */}
        <div style={{display:'flex',justifyContent:'center',marginTop:'18px'}}>
          <button onClick={()=>router.push('/wiki')}
            style={{
              border:'none',background:'transparent',padding:'6px 10px',
              fontSize:'12px',fontWeight:600,color:P.sub,cursor:'pointer',fontFamily:'inherit',
            }}>
            ← 족보 목록으로
          </button>
        </div>

        {/* 댓글 */}
        {isPostUnlocked&&(
          <section style={cardStyle}>
            <div style={{
              display:'flex',alignItems:'baseline',gap:'6px',marginBottom:'16px',
            }}>
              <span style={{fontSize:'13.5px',fontWeight:700,color:P.ink}}>댓글</span>
              <span style={{
                fontSize:'12px',color:P.mute,fontVariantNumeric:'tabular-nums',
              }}>{comments.length}</span>
            </div>

            {currentUser ? (
              <div style={{display:'flex',gap:'8px',marginBottom:'18px'}}>
                <input value={commentText} onChange={e=>setCommentText(e.target.value)}
                  placeholder="댓글을 입력하세요"
                  onKeyDown={e=>e.key==='Enter'&&handleComment()}
                  style={{...inputStyle,flex:1}}/>
                <button onClick={handleComment}
                  style={{
                    height:'44px',padding:'0 16px',background:P.ink,color:'#fff',
                    border:'none',borderRadius:R.md,fontSize:'12.5px',fontWeight:700,
                    cursor:'pointer',fontFamily:'inherit',whiteSpace:'nowrap',
                  }}>등록</button>
              </div>
            ) : (
              <div style={{
                fontSize:'12px',color:P.mute,marginBottom:'16px',padding:'14px',
                background:P.fill,borderRadius:R.md,textAlign:'center',
              }}>
                댓글을 달려면 로그인해주세요
              </div>
            )}

            {comments.length===0 ? (
              <div style={{textAlign:'center',padding:'28px 0',color:P.mute,fontSize:'12px'}}>
                첫 댓글을 남겨보세요.
              </div>
            ) : (
              <div style={{display:'flex',flexDirection:'column',marginTop:'-12px'}}>
                {comments.map(c=><div key={c.id}><CommentItem c={c}/></div>)}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
