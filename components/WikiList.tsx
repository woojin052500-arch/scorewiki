'use client'
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, Lock, Trash2 } from 'lucide-react'
import { supabase, getIsAdmin } from '@/lib/supabase'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { P } from '@/lib/theme'
import VoteButtons from '@/components/VoteButtons'
import KakaoAdFit from '@/components/KakaoAdFit'
import UserNickname from '@/components/common/UserNickname'

interface Props {
  refreshTrigger: number; search: string; activeTab: string
  sort: 'recent'|'likes'|'score'; isUnlocked: boolean
  board: '입시'|'자유'; myPoints: number; onPointsChange: () => void
}

const PAGE_SIZE = 10
const UNLOCK_COST = 50

const cardStyle: React.CSSProperties = {
  background: P.surface,
  border: `1px solid ${P.line}`,
  borderRadius: '14px',
  padding: '18px',
}

export default function WikiList({
  refreshTrigger,search,activeTab,sort,isUnlocked,board,myPoints,onPointsChange
}: Props) {
  const router = useRouter()
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set())
  const [myVotes, setMyVotes] = useState<Record<number,'up'|'down'>>({})
  const [unlockedIds, setUnlockedIds] = useState<Set<number>>(new Set())
  const [isAdmin, setIsAdmin] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [unlocking, setUnlocking] = useState<number|null>(null)
  const [equippedBadgesByUser, setEquippedBadgesByUser] = useState<Record<string,string[]>>({})

  useEffect(() => {
    supabase.auth.getUser().then(({data}) => setCurrentUser(data.user))
    getIsAdmin().then(setIsAdmin)
  },[])

  useEffect(() => { setPage(1) },[search,activeTab,sort,refreshTrigger,board])

  useEffect(() => {
    const fetch_ = async () => {
      setLoading(true)
      let q = supabase
        .from('wiki_posts_with_likes')
        .select('*, author_profile:profiles!author_id(total_likes,is_special,is_pioneer)',{count:'exact'})
        .eq('board', board)
        .order(sort==='likes'?'likes_count':sort==='score'?'score':'created_at',{ascending:false})
        .range((page-1)*PAGE_SIZE, page*PAGE_SIZE-1)
      if (activeTab!=='전체') q = q.eq('category',activeTab)
      if (search) q = q.or(`school_name.ilike.%${search}%,content.ilike.%${search}%`)
      const {data,error,count} = await q
      if (error) console.error(error)
      if (data) {
        setPosts(data)
        const authorIds = Array.from(new Set(data.map((p:any)=>p.author_id).filter(Boolean)))
        if (authorIds.length > 0) {
          const {data:br} = await supabase.from('user_badges')
            .select('user_id,badge_id,equipped_slot')
            .in('user_id',authorIds).not('equipped_slot','is',null).order('equipped_slot')
          const bm:Record<string,string[]> = {}
          ;(br??[]).forEach((r:any)=>{bm[r.user_id]??=[];bm[r.user_id].push(r.badge_id)})
          setEquippedBadgesByUser(bm)
        } else setEquippedBadgesByUser({})
      } else setPosts([])
      if (count!==null) setTotal(count)
      setLoading(false)
    }
    fetch_()
  },[search,activeTab,sort,refreshTrigger,page,board])

  useEffect(() => {
    const f = async () => {
      const {data:{user}} = await supabase.auth.getUser()
      if (!user) return
      const {data:likes} = await supabase.from('post_likes').select('post_id').eq('user_id',user.id)
      if (likes) setLikedIds(new Set(likes.map((l:any)=>l.post_id)))
      const {data:votes} = await supabase.from('post_votes').select('post_id,vote_type').eq('user_id',user.id)
      if (votes) {const m:Record<number,'up'|'down'>={};votes.forEach((v:any)=>{m[v.post_id]=v.vote_type});setMyVotes(m)}
      const {data:unlocks} = await supabase.from('post_unlocks').select('post_id').eq('user_id',user.id)
      if (unlocks) setUnlockedIds(new Set(unlocks.map((u:any)=>u.post_id)))
    }
    f()
  },[refreshTrigger])

  const handlePostClick = (post:any) => {
    const ok = isUnlocked||unlockedIds.has(post.id)||currentUser?.id===post.author_id||isAdmin
    if (!ok) return
    router.push(`/wiki/${post.id}`)
  }

  const handleUnlock = async (e:React.MouseEvent, post:any) => {
    e.stopPropagation()
    if (!currentUser) return
    if (myPoints < UNLOCK_COST) {
      if (confirm(`포인트 부족 (${myPoints}P)\n충전할까요?`)) router.push('/points')
      return
    }
    if (!confirm(`${UNLOCK_COST}P로 열람할까요?`)) return
    setUnlocking(post.id)
    const {error} = await supabase.rpc('unlock_post',{p_user_id:currentUser.id,p_post_id:post.id,p_cost:UNLOCK_COST})
    setUnlocking(null)
    if (error) {alert('오류: '+error.message);return}
    setUnlockedIds(prev=>new Set(prev).add(post.id))
    onPointsChange()
    router.push(`/wiki/${post.id}`)
  }

  const handleLike = async (e:React.MouseEvent, post:any) => {
    e.stopPropagation()
    const {data:{user}} = await supabase.auth.getUser()
    if (!user) return
    const isLiked = likedIds.has(post.id)
    if (isLiked) {
      setLikedIds(prev=>{const s=new Set(prev);s.delete(post.id);return s})
      setPosts(prev=>prev.map(p=>p.id===post.id?{...p,likes_count:Math.max(0,(p.likes_count??0)-1)}:p))
      await supabase.from('post_likes').delete().eq('user_id',user.id).eq('post_id',post.id)
    } else {
      setLikedIds(prev=>new Set(prev).add(post.id))
      setPosts(prev=>prev.map(p=>p.id===post.id?{...p,likes_count:(p.likes_count??0)+1}:p))
      await supabase.from('post_likes').insert({post_id:post.id,user_id:user.id}).select().maybeSingle()
    }
  }

  const handleDeletePost = async (e:React.MouseEvent, postId:number) => {
    e.stopPropagation()
    if (!confirm('삭제할까요?')) return
    const res = await fetchWithAuth('/api/posts/delete',{method:'POST',body:JSON.stringify({postId})})
    if (!res.ok) {const err=await res.json();alert(err.message??'삭제 실패');return}
    setPosts(prev=>prev.filter(p=>p.id!==postId))
  }

  const totalPages = Math.ceil(total/PAGE_SIZE)

  if (loading) return (
    <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
      {[1,2,3].map(i=>(
        <div key={i} style={{...cardStyle,height:'132px'}}>
          <div style={{height:'12px',width:'38%',background:P.fill,borderRadius:'99px',marginBottom:'14px'}}/>
          <div style={{height:'10px',width:'92%',background:P.fill,borderRadius:'99px',marginBottom:'8px'}}/>
          <div style={{height:'10px',width:'74%',background:P.fill,borderRadius:'99px'}}/>
        </div>
      ))}
    </div>
  )

  if (posts.length===0) return (
    <div style={{
      textAlign:'center',padding:'64px 20px',color:P.mute,fontSize:'13px',
      background:P.surface,border:`1px solid ${P.line}`,borderRadius:'14px',
    }}>
      <div style={{fontSize:'14px',fontWeight:600,color:P.body,marginBottom:'6px'}}>
        아직 등록된 족보가 없어요
      </div>
      <div style={{fontSize:'12px',color:P.mute}}>첫 번째 족보를 남겨보세요.</div>
    </div>
  )

  return (
    <>
      <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
        {posts.map((post,index)=>{
          const isLiked = likedIds.has(post.id)
          const nickname = post.author_nickname??'익명'
          const date = new Date(post.created_at)
          const dateStr = `${date.getMonth()+1}.${date.getDate()}`
          const authorBadges = post.author_id?(equippedBadgesByUser[post.author_id]??[]):[]
          const isPostUnlocked = isUnlocked||unlockedIds.has(post.id)||currentUser?.id===post.author_id||isAdmin
          const likesCount = post.likes_count??0

          return (
            <React.Fragment key={post.id}>
              <article
                onClick={()=>handlePostClick(post)}
                style={{
                  ...cardStyle,
                  cursor:isPostUnlocked?'pointer':'default',
                  transition:'border-color 0.15s',
                }}
                onMouseEnter={e=>{if(isPostUnlocked){e.currentTarget.style.borderColor=P.faint}}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=P.line}}>

                {/* 헤더 */}
                <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'12px'}}>
                  <span style={{
                    fontSize:'12.5px',fontWeight:700,color:P.ink,
                    whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',
                  }}>
                    {post.school_name}
                  </span>
                  <span style={{fontSize:'11px',color:P.faint}}>·</span>
                  <span style={{fontSize:'12px',color:P.mute,flexShrink:0}}>{post.category}</span>
                  <div style={{flex:1}}/>
                  <span style={{fontSize:'11px',color:P.mute,flexShrink:0,fontVariantNumeric:'tabular-nums'}}>
                    {dateStr}
                  </span>
                </div>

                {/* 본문 */}
                <div style={{marginBottom:isPostUnlocked?'14px':'10px'}}>
                  <div style={{
                    fontSize:'13.5px',lineHeight:1.75,
                    color:isPostUnlocked?P.body:P.sub,
                    display:'-webkit-box',WebkitLineClamp:isPostUnlocked?3:2,
                    WebkitBoxOrient:'vertical',overflow:'hidden',
                    wordBreak:'keep-all',overflowWrap:'break-word',
                  }}>
                    {post.content}
                  </div>
                </div>

                {/* 잠금 CTA */}
                {!isPostUnlocked&&(
                  <div onClick={e=>e.stopPropagation()}
                    style={{
                      marginBottom:'14px',borderRadius:'10px',padding:'12px 14px',
                      background:P.fill,border:`1px solid ${P.line}`,
                      display:'flex',alignItems:'center',justifyContent:'space-between',gap:'12px',
                    }}>
                    <div style={{minWidth:0}}>
                      <div style={{
                        display:'flex',alignItems:'center',gap:'5px',
                        fontSize:'12px',fontWeight:600,color:P.ink,marginBottom:'2px',
                      }}>
                        <Lock size={12} strokeWidth={1.8} color={P.sub}/>
                        {currentUser?'포인트로 전체 열람':'가입하고 전체 열람'}
                      </div>
                      <div style={{fontSize:'11px',color:P.mute,fontVariantNumeric:'tabular-nums'}}>
                        {currentUser
                          ? <>보유 <b style={{fontWeight:700,color:P.body}}>{myPoints}P</b> · 필요 {UNLOCK_COST}P</>
                          : <>가입 즉시 100P · 족보 2개 열람</>}
                      </div>
                    </div>
                    {currentUser?(
                      <button onClick={e=>handleUnlock(e,post)} disabled={unlocking===post.id}
                        style={{
                          flexShrink:0,height:'32px',padding:'0 12px',borderRadius:'8px',
                          background:myPoints>=UNLOCK_COST?P.ink:P.fillStrong,
                          color:myPoints>=UNLOCK_COST?'#fff':P.mute,
                          border:'none',fontSize:'11.5px',fontWeight:700,
                          cursor:myPoints>=UNLOCK_COST&&unlocking!==post.id?'pointer':'not-allowed',
                          fontFamily:'inherit',whiteSpace:'nowrap',
                        }}>
                        {unlocking===post.id?'처리 중':myPoints>=UNLOCK_COST?`${UNLOCK_COST}P 열람`:'충전'}
                      </button>
                    ):(
                      <button onClick={()=>router.push('/wiki')}
                        style={{
                          flexShrink:0,height:'32px',padding:'0 12px',borderRadius:'8px',
                          background:P.ink,color:'#fff',border:'none',
                          fontSize:'11.5px',fontWeight:700,cursor:'pointer',fontFamily:'inherit',
                          whiteSpace:'nowrap',
                        }}>
                        무료 가입
                      </button>
                    )}
                  </div>
                )}

                {/* 하단 */}
                <div style={{
                  display:'flex',alignItems:'center',justifyContent:'space-between',
                  paddingTop:'12px',borderTop:`1px solid ${P.hairline}`,
                }}>
                  <div style={{display:'flex',alignItems:'center',gap:'7px',fontSize:'12px',color:P.mute,minWidth:0}}>
                    <div style={{
                      width:'22px',height:'22px',borderRadius:'50%',
                      background:P.fill,color:P.sub,fontSize:'9.5px',fontWeight:700,
                      display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,
                    }}>
                      {nickname[0]?.toUpperCase()}
                    </div>
                    <UserNickname nickname={nickname} badges={authorBadges} size="sm"/>
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:'8px'}} onClick={e=>e.stopPropagation()}>
                    {isAdmin&&(
                      <button onClick={e=>handleDeletePost(e,post.id)}
                        aria-label="삭제"
                        style={{
                          width:'28px',height:'28px',borderRadius:'8px',border:'none',
                          background:'transparent',color:P.mute,
                          display:'flex',alignItems:'center',justifyContent:'center',
                          cursor:'pointer',
                        }}>
                        <Trash2 size={13} strokeWidth={1.8}/>
                      </button>
                    )}
                    <button onClick={e=>handleLike(e,post)}
                      style={{
                        display:'flex',alignItems:'center',gap:'4px',height:'28px',
                        padding:'0 9px',borderRadius:'99px',
                        border:`1px solid ${isLiked?P.ink:P.line}`,
                        background:P.surface,
                        color:isLiked?P.ink:P.mute,fontSize:'11.5px',fontWeight:600,
                        cursor:'pointer',fontFamily:'inherit',
                        fontVariantNumeric:'tabular-nums',
                      }}>
                      <Heart size={12} strokeWidth={1.8} fill={isLiked?'currentColor':'none'}/>
                      {likesCount}
                    </button>
                  </div>
                </div>

                <div style={{display:'flex',justifyContent:'flex-end',marginTop:'8px'}} onClick={e=>e.stopPropagation()}>
                  <VoteButtons postId={post.id} authorId={post.author_id}
                    upvotes={post.upvotes_count??0} downvotes={post.downvotes_count??0}
                    myVote={myVotes[post.id]??null}/>
                </div>
              </article>

              {(index+1)%5===0&&index!==posts.length-1&&(
                <div style={{
                  borderRadius:'14px',overflow:'hidden',background:P.bg,
                  border:`1px solid ${P.line}`,textAlign:'center',
                }}>
                  <div style={{fontSize:'9px',letterSpacing:'0.16em',color:P.faint,paddingTop:'8px'}}>AD</div>
                  <KakaoAdFit adUnitId="DAN-iDAEIZmkth6ucvYs" width={320} height={100}/>
                </div>
              )}
            </React.Fragment>
          )
        })}
      </div>

      {/* 페이지네이션 */}
      {totalPages>1&&(
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'4px',marginTop:'24px'}}>
          <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}
            style={{
              width:'32px',height:'32px',border:`1px solid ${P.line}`,
              background:P.surface,borderRadius:'8px',color:page===1?P.faint:P.sub,
              cursor:page===1?'not-allowed':'pointer',
              fontSize:'13px',display:'flex',alignItems:'center',justifyContent:'center',
            }}>‹</button>
          {Array.from({length:totalPages},(_,i)=>i+1)
            .filter(p=>p===1||p===totalPages||Math.abs(p-page)<=1)
            .reduce((acc:(number|string)[],p,idx,arr)=>{
              if(idx>0&&(p as number)-(arr[idx-1] as number)>1) acc.push('...')
              acc.push(p);return acc
            },[])
            .map((p,idx)=>(
              p==='...'
                ?<span key={`d${idx}`} style={{fontSize:'12px',color:P.faint,padding:'0 4px'}}>···</span>
                :<button key={p} onClick={()=>setPage(p as number)}
                    style={{
                      width:'32px',height:'32px',border:`1px solid ${page===p?P.ink:P.line}`,
                      background:page===p?P.ink:P.surface,borderRadius:'8px',
                      fontSize:'12px',fontWeight:page===p?700:500,
                      cursor:'pointer',color:page===p?'#fff':P.body,fontFamily:'inherit',
                      fontVariantNumeric:'tabular-nums',
                    }}>{p}</button>
            ))}
          <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages}
            style={{
              width:'32px',height:'32px',border:`1px solid ${P.line}`,
              background:P.surface,borderRadius:'8px',
              cursor:page===totalPages?'not-allowed':'pointer',
              color:page===totalPages?P.faint:P.sub,
              fontSize:'13px',display:'flex',alignItems:'center',justifyContent:'center',
            }}>›</button>
        </div>
      )}
      <div style={{
        textAlign:'center',fontSize:'11px',color:P.mute,marginTop:'12px',
        fontVariantNumeric:'tabular-nums',
      }}>
        전체 {total}개 · {page}/{totalPages} 페이지
      </div>
    </>
  )
}
