'use client'
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getIsAdmin } from '@/lib/supabase'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import VoteButtons from '@/components/VoteButtons'
import KakaoAdFit from '@/components/KakaoAdFit'
import UserNickname from '@/components/common/UserNickname'

const C = {
  navy:'#1a1c2e', purple:'#6366f1', purpleL:'#818cf8', gold:'#fbbf24',
  bg:'#f9fafb', white:'#ffffff', gray1:'#f3f4f6', gray2:'#e5e7eb',
  gray3:'#9ca3af', gray4:'#6b7280', dark:'#111827',
}
const SHADOW = '0 2px 12px rgba(0,0,0,0.07)'
const SHADOW_MD = '0 4px 20px rgba(0,0,0,0.10)'

interface Props {
  refreshTrigger: number; search: string; activeTab: string
  sort: 'recent'|'likes'|'score'; isUnlocked: boolean
  board: '입시'|'자유'; myPoints: number; onPointsChange: () => void
}

const PAGE_SIZE = 10
const UNLOCK_COST = 50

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
        <div key={i} style={{height:'130px',background:'linear-gradient(90deg,#f3f4f6 25%,#e5e7eb 50%,#f3f4f6 75%)',
          borderRadius:'16px',animation:'shimmer 1.5s infinite'}}/>
      ))}
    </div>
  )

  if (posts.length===0) return (
    <div style={{textAlign:'center',padding:'60px 20px',color:C.gray3,fontSize:'13px'}}>
      <div style={{fontSize:'40px',marginBottom:'12px'}}>📭</div>
      아직 게시글이 없어요. 첫 글을 남겨보세요!
    </div>
  )

  return (
    <>
      <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
        {posts.map((post,index)=>{
          const isLiked = likedIds.has(post.id)
          const color = COLORS[post.id%COLORS.length]
          const nickname = post.author_nickname??'익명'
          const date = new Date(post.created_at)
          const dateStr = `${date.getMonth()+1}/${date.getDate()}`
          const cat = CAT[post.category]??{bg:C.gray1,color:C.gray4,emoji:'📄'}
          const authorBadges = post.author_id?(equippedBadgesByUser[post.author_id]??[]):[]
          const isPostUnlocked = isUnlocked||unlockedIds.has(post.id)||currentUser?.id===post.author_id||isAdmin
          const likesCount = post.likes_count??0

          return (
            <React.Fragment key={post.id}>
              <div onClick={()=>handlePostClick(post)}
                style={{background:C.white,borderRadius:'16px',padding:'16px',
                  cursor:isPostUnlocked?'pointer':'default',
                  boxShadow:SHADOW,border:`1px solid ${C.gray1}`,
                  transition:'all 0.15s'}}
                onMouseEnter={e=>{if(isPostUnlocked){e.currentTarget.style.boxShadow=SHADOW_MD;e.currentTarget.style.borderColor=C.gray2}}}
                onMouseLeave={e=>{e.currentTarget.style.boxShadow=SHADOW;e.currentTarget.style.borderColor=C.gray1}}>

                {/* 헤더 */}
                <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'10px'}}>
                  <span style={{background:'#dbeafe',color:'#1d4ed8',fontSize:'11px',
                    fontWeight:700,padding:'3px 9px',borderRadius:'6px',flexShrink:0}}>
                    {post.school_name}
                  </span>
                  <span style={{...{background:cat.bg,color:cat.color},fontSize:'11px',
                    fontWeight:600,padding:'3px 9px',borderRadius:'99px',flexShrink:0,
                    display:'flex',alignItems:'center',gap:'3px'}}>
                    {cat.emoji} {post.category}
                  </span>
                  <div style={{flex:1}}/>
                  {isPostUnlocked&&(
                    <span style={{fontSize:'10px',color:C.gray3}}>{dateStr}</span>
                  )}
                </div>

                {/* 본문 */}
                <div style={{position:'relative',marginBottom:isPostUnlocked?'12px':'8px'}}>
                  <div style={{fontSize:'13px',color:isPostUnlocked?'#374151':C.gray3,lineHeight:1.75,
                    display:'-webkit-box',WebkitLineClamp:isPostUnlocked?3:2,
                    WebkitBoxOrient:'vertical',overflow:'hidden'}}>
                    {post.content}
                  </div>
                  {!isPostUnlocked&&(
                    <div style={{position:'absolute',bottom:0,left:0,right:0,height:'32px',
                      background:'linear-gradient(transparent,#fff)',pointerEvents:'none'}}/>
                  )}
                </div>

                {/* 잠금 CTA */}
                {!isPostUnlocked&&(
                  <div onClick={e=>e.stopPropagation()}
                    style={{marginBottom:'12px',borderRadius:'12px',padding:'12px 14px',
                      background:currentUser?'#f5f3ff':'linear-gradient(135deg,#f0fdf4,#dcfce7)',
                      border:`1px solid ${currentUser?'#ddd6fe':'#86efac'}`,
                      display:'flex',alignItems:'center',justifyContent:'space-between',gap:'10px'}}>
                    <div>
                      {currentUser?(
                        <>
                          <div style={{fontSize:'12px',fontWeight:800,color:C.purple,marginBottom:'2px'}}>
                            🔒 포인트로 전체 열람하기
                          </div>
                          <div style={{fontSize:'11px',color:'#7c3aed'}}>
                            보유 <b>{myPoints}P</b> · 필요 <b>{UNLOCK_COST}P</b>
                            {myPoints<UNLOCK_COST&&<span style={{color:'#dc2626',marginLeft:'4px'}}>(부족)</span>}
                          </div>
                        </>
                      ):(
                        <>
                          <div style={{fontSize:'12px',fontWeight:800,color:'#166534',marginBottom:'2px'}}>
                            🎁 가입하면 100P 무료!
                          </div>
                          <div style={{fontSize:'11px',color:'#16a34a'}}>족보 2개 바로 열람 가능</div>
                        </>
                      )}
                    </div>
                    {currentUser?(
                      <button onClick={e=>handleUnlock(e,post)} disabled={unlocking===post.id}
                        style={{flexShrink:0,height:'34px',padding:'0 14px',borderRadius:'10px',
                          background:myPoints>=UNLOCK_COST?C.purple:'#e5e7eb',
                          color:myPoints>=UNLOCK_COST?C.white:C.gray3,
                          border:'none',fontSize:'12px',fontWeight:700,
                          cursor:myPoints>=UNLOCK_COST&&unlocking!==post.id?'pointer':'not-allowed',
                          fontFamily:'inherit',whiteSpace:'nowrap',
                          boxShadow:myPoints>=UNLOCK_COST?'0 3px 10px rgba(99,102,241,0.35)':'none'}}>
                        {unlocking===post.id?'처리중..':myPoints>=UNLOCK_COST?`${UNLOCK_COST}P 열람`:'충전하기'}
                      </button>
                    ):(
                      <button onClick={()=>router.push('/wiki')}
                        style={{flexShrink:0,height:'34px',padding:'0 14px',borderRadius:'10px',
                          background:'#16a34a',color:C.white,border:'none',
                          fontSize:'12px',fontWeight:700,cursor:'pointer',fontFamily:'inherit'}}>
                        무료 가입 →
                      </button>
                    )}
                  </div>
                )}

                {/* 하단 */}
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',
                  paddingTop:'10px',borderTop:`1px solid ${C.gray1}`}}>
                  <div style={{display:'flex',alignItems:'center',gap:'6px',fontSize:'12px',color:C.gray3}}>
                    <div style={{width:'20px',height:'20px',borderRadius:'50%',
                      background:color,color:C.white,fontSize:'9px',fontWeight:700,
                      display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                      {nickname[0].toUpperCase()}
                    </div>
                    <UserNickname nickname={nickname} badges={authorBadges} size="sm"/>
                    {!isPostUnlocked&&<><span>·</span><span>{dateStr}</span></>}
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:'6px'}} onClick={e=>e.stopPropagation()}>
                    {isAdmin&&(
                      <button onClick={e=>handleDeletePost(e,post.id)}
                        style={{height:'26px',padding:'0 8px',borderRadius:'6px',
                          border:'1px solid #fecaca',background:'#fff5f5',color:'#dc2626',
                          fontSize:'11px',fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>🗑</button>
                    )}
                    <button onClick={e=>handleLike(e,post)}
                      style={{display:'flex',alignItems:'center',gap:'4px',height:'28px',
                        padding:'0 10px',borderRadius:'99px',
                        border:`1.5px solid ${isLiked?'#f43f5e':C.gray2}`,
                        background:isLiked?'#fff1f2':C.white,
                        color:isLiked?'#f43f5e':C.gray3,fontSize:'12px',fontWeight:600,
                        cursor:'pointer',fontFamily:'inherit'}}>
                      {isLiked?'♥':'♡'} {likesCount}
                    </button>
                  </div>
                </div>

                <div style={{display:'flex',justifyContent:'flex-end',marginTop:'8px'}} onClick={e=>e.stopPropagation()}>
                  <VoteButtons postId={post.id} authorId={post.author_id}
                    upvotes={post.upvotes_count??0} downvotes={post.downvotes_count??0}
                    myVote={myVotes[post.id]??null}/>
                </div>
              </div>

              {(index+1)%5===0&&index!==posts.length-1&&(
                <div style={{borderRadius:'16px',overflow:'hidden',background:C.white,border:`1px solid ${C.gray1}`}}>
                  <div style={{fontSize:'10px',color:C.gray3,textAlign:'center',paddingTop:'8px'}}>광고</div>
                  <KakaoAdFit adUnitId="DAN-7PA0fLrVXKXNsol4" width={320} height={100}/>
                </div>
              )}
            </React.Fragment>
          )
        })}
      </div>

      {/* 페이지네이션 */}
      {totalPages>1&&(
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'6px',marginTop:'20px'}}>
          <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}
            style={{width:'34px',height:'34px',border:`1px solid ${C.gray2}`,
              background:page===1?C.gray1:C.white,borderRadius:'10px',
              cursor:page===1?'not-allowed':'pointer',color:page===1?C.gray3:C.dark,
              fontSize:'14px',display:'flex',alignItems:'center',justifyContent:'center'}}>‹</button>
          {Array.from({length:totalPages},(_,i)=>i+1)
            .filter(p=>p===1||p===totalPages||Math.abs(p-page)<=1)
            .reduce((acc:(number|string)[],p,idx,arr)=>{
              if(idx>0&&(p as number)-(arr[idx-1] as number)>1) acc.push('...')
              acc.push(p);return acc
            },[])
            .map((p,idx)=>(
              p==='...'
                ?<span key={`d${idx}`} style={{fontSize:'13px',color:C.gray3,padding:'0 4px'}}>...</span>
                :<button key={p} onClick={()=>setPage(p as number)}
                    style={{width:'34px',height:'34px',border:`1px solid ${page===p?C.purple:C.gray2}`,
                      background:page===p?C.purple:C.white,borderRadius:'10px',
                      fontSize:'13px',fontWeight:page===p?700:400,
                      cursor:'pointer',color:page===p?C.white:C.dark,fontFamily:'inherit'}}>{p}</button>
            ))}
          <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages}
            style={{width:'34px',height:'34px',border:`1px solid ${C.gray2}`,
              background:page===totalPages?C.gray1:C.white,borderRadius:'10px',
              cursor:page===totalPages?'not-allowed':'pointer',
              color:page===totalPages?C.gray3:C.dark,
              fontSize:'14px',display:'flex',alignItems:'center',justifyContent:'center'}}>›</button>
        </div>
      )}
      <div style={{textAlign:'center',fontSize:'11px',color:C.gray3,marginTop:'8px'}}>
        전체 {total}개 · {page}/{totalPages} 페이지
      </div>
    </>
  )
}
