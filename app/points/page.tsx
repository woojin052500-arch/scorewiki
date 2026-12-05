'use client'
import React from 'react'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Zap, Copy, Check, MessageCircle } from 'lucide-react'

const C = {
  navy:'#1a1c2e', navy2:'#252847', purple:'#6366f1', purpleL:'#818cf8',
  gold:'#fbbf24', bg:'#f9fafb', white:'#ffffff',
  gray1:'#f3f4f6', gray2:'#e5e7eb', gray3:'#9ca3af', gray4:'#6b7280', dark:'#111827',
  green:'#10b981', red:'#f43f5e',
}
const SHADOW = '0 2px 12px rgba(0,0,0,0.07)'
const BANNER_HEIGHT = 0 // 상단 고정 배너 없음 (누적 결제액 바 제거)

const PACKAGES = [
  { price:500,   points:150,   base:100,  bonus:50,   bonusRate:'+50%',  label:null,           highlight:false, accent:C.purple },
  { price:1500,  points:450,   base:300,  bonus:150,  bonusRate:'+50%',  label:null,           highlight:false, accent:C.purple },
  { price:2500,  points:850,   base:500,  bonus:350,  bonusRate:'+70%',  label:'보너스 강조',  highlight:false, accent:'#7c3aed' },
  { price:5000,  points:2000,  base:1000, bonus:1000, bonusRate:'+100%', label:'강력 추천',    highlight:true,  accent:C.navy },
  { price:15000, points:7500,  base:3000, bonus:4500, bonusRate:'+150%', label:'베스트 가성비',highlight:false, accent:C.green },
  { price:25000, points:15000, base:5000, bonus:10000,bonusRate:'+200%', label:'VVIP',         highlight:false, accent:'#d97706' },
]

const ACCOUNT        = '3516376760453'
const ACCOUNT_BANK   = 'NH농협(지역조합)'
const ACCOUNT_HOLDER = '염우진'
const KAKAO_URL      = 'https://open.kakao.com/o/gJkgcDni'

export default function PointsPage() {
  const router = useRouter()
  const [copied, setCopied]   = useState(false)
  const [selected, setSelected] = useState<number|null>(null)
  const [user, setUser]       = useState<any>(null)
  const [nickname, setNickname] = useState('')
  const [myPoints, setMyPoints] = useState(0)
  const [requesting, setRequesting] = useState(false)
  const [requested, setRequested]   = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(async({data}) => {
      if (!data.user) return
      setUser(data.user)
      const {data:p} = await supabase.from('profiles').select('nickname,points').eq('id',data.user.id).single()
      if (p) { setNickname(p.nickname??''); setMyPoints(p.points??0) }
    })
  },[])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(ACCOUNT)
    setCopied(true); setTimeout(()=>setCopied(false),2000)
  }

  const handleRequest = async () => {
    if (!selected) { alert('패키지를 선택해주세요.'); return }
    if (!user) { alert('로그인이 필요해요.'); router.push('/wiki'); return }
    const pkg = PACKAGES.find(p=>p.price===selected)!
    setRequesting(true)
    const {error} = await supabase.from('point_requests').insert({
      user_id:user.id, user_nickname:nickname||'익명',
      amount:pkg.price, points:pkg.points, status:'pending',
    })
    setRequesting(false)
    if (error) { alert('오류: '+error.message); return }
    setRequested(true)
    setTimeout(()=>window.open(KAKAO_URL,'_blank'),500)
  }

  const fmt = (n:number) => n.toLocaleString('ko-KR')
  const selectedPkg = PACKAGES.find(p=>p.price===selected)
  const firstBonus  = selectedPkg ? Math.round(selectedPkg.points*0.1) : 0
  const totalPoints = selectedPkg ? selectedPkg.points+firstBonus : 0

  return (
    <div style={{minHeight:'100vh',background:C.bg,
      fontFamily:"-apple-system,'Apple SD Gothic Neo',sans-serif",color:C.dark}}>

      {/* NAV */}
      <nav style={{background:C.white,borderBottom:`1px solid ${C.gray2}`,height:'56px',
        display:'flex',alignItems:'center',padding:'0 16px',gap:'12px',
        position:'sticky',top:`${BANNER_HEIGHT}px`,zIndex:50,
        boxShadow:'0 1px 8px rgba(0,0,0,0.04)'}}>
        <button onClick={()=>router.back()}
          style={{width:'36px',height:'36px',border:'none',background:C.gray1,
            borderRadius:'10px',cursor:'pointer',fontSize:'16px',
            display:'flex',alignItems:'center',justifyContent:'center'}}>←</button>
        <span style={{fontSize:'16px',fontWeight:900,flex:1,color:C.navy,letterSpacing:'-0.5px'}}>
          Score<span style={{color:C.purple}}>Wiki</span>
        </span>
        <span style={{fontSize:'12px',color:C.gray3,fontWeight:600}}>포인트 충전</span>
        {user&&(
          <div style={{display:'flex',gap:'6px',alignItems:'center'}}>
            <div style={{fontSize:'13px',fontWeight:800,color:C.gold,
              background:C.navy,padding:'5px 12px',borderRadius:'10px'}}>
              {fmt(myPoints)}P
            </div>
            <button onClick={()=>router.push('/points/history')}
              style={{fontSize:'11px',fontWeight:600,color:C.gray4,background:C.gray1,
                border:'none',borderRadius:'8px',padding:'5px 10px',cursor:'pointer',fontFamily:'inherit'}}>
              내역
            </button>
          </div>
        )}
      </nav>

      <div style={{maxWidth:'640px',margin:'0 auto',padding:'16px 14px 60px'}}>

        {/* 히어로 카드 */}
        <div style={{borderRadius:'20px',
          background:`linear-gradient(135deg, ${C.navy} 0%, ${C.navy2} 100%)`,
          padding:'24px 20px',marginBottom:'14px',position:'relative',overflow:'hidden',
          boxShadow:'0 8px 32px rgba(26,28,46,0.28)'}}>
          <div style={{position:'absolute',top:'-40px',right:'-40px',width:'160px',height:'160px',
            borderRadius:'50%',background:'rgba(99,102,241,0.12)'}}/>
          <div style={{position:'absolute',bottom:'-30px',left:'20%',width:'100px',height:'100px',
            borderRadius:'50%',background:'rgba(251,191,36,0.08)'}}/>

          <div style={{position:'relative'}}>
            <div style={{fontSize:'11px',color:'rgba(255,255,255,0.4)',letterSpacing:'1.5px',
              fontWeight:700,marginBottom:'6px'}}>POINT CHARGE</div>
            <div style={{fontSize:'22px',fontWeight:900,color:C.white,marginBottom:'6px',
              lineHeight:1.3,letterSpacing:'-0.5px'}}>
              지금 충전하면<br/>
              <span style={{color:C.gold}}>최대 3배 포인트</span>
            </div>
            <div style={{fontSize:'12px',color:'rgba(255,255,255,0.5)',lineHeight:1.7,marginBottom:'14px'}}>
              계좌 입금 후 카카오톡으로 알려주시면 바로 지급
            </div>
            <div style={{display:'inline-flex',alignItems:'center',gap:'6px',
              padding:'6px 14px',borderRadius:'99px',
              background:'rgba(251,191,36,0.15)',border:'1px solid rgba(251,191,36,0.3)'}}>
              <span style={{fontSize:'14px'}}>⭐</span>
              <span style={{fontSize:'12px',fontWeight:700,color:C.gold}}>
                신규 개업 기념 +10% 추가 보너스
              </span>
            </div>
          </div>
        </div>

        {/* 필수 고지 */}
        <div style={{background:C.white,border:`1px solid ${C.gray1}`,borderRadius:'14px',
          padding:'14px 16px',marginBottom:'14px',boxShadow:SHADOW}}>
          <div style={{fontSize:'12px',fontWeight:800,color:C.navy,marginBottom:'8px',
            display:'flex',alignItems:'center',gap:'6px'}}>
            📋 충전 전 필수 확인사항
          </div>
          {[
            '포인트 소진 기한은 결제 시점부터 1년 이내이며, 미사용 포인트는 소멸됩니다.',
            '챌린지 상금은 ScoreWiki 내 포인트로 지급되며, 현금 전환은 불가합니다.',
            '모든 거래 책임과 환불·민원은 우진에듀랩(WJedulab)에서 진행합니다.',
            '민원 담당자: 염우진 · woojin052501@gmail.com',
          ].map((t,i)=>(
            <div key={i} style={{display:'flex',gap:'6px',fontSize:'11px',
              color:C.gray4,marginBottom:'4px',lineHeight:1.7,alignItems:'flex-start'}}>
              <span style={{color:C.gray2,flexShrink:0}}>·</span>{t}
            </div>
          ))}
        </div>

        {/* 무료 포인트 카드 */}
        <div style={{display:'flex',gap:'8px',marginBottom:'14px'}}>
          {[
            {label:'출석 보너스',value:'매일 +10P',sub:'7일 연속 50P',emoji:'📅'},
            {label:'족보 등록',value:'+25P',sub:'즉시 지급',emoji:'✍️'},
            {label:'신규 가입',value:'+100P',sub:'즉시 지급',emoji:'🎁'},
          ].map((item,i)=>(
            <div key={i} style={{flex:1,background:C.white,borderRadius:'14px',padding:'14px 10px',
              border:`1px solid ${C.gray1}`,textAlign:'center',boxShadow:SHADOW}}>
              <div style={{fontSize:'20px',marginBottom:'6px'}}>{item.emoji}</div>
              <div style={{fontSize:'11px',color:C.gray3,marginBottom:'3px'}}>{item.label}</div>
              <div style={{fontSize:'14px',fontWeight:900,color:C.navy}}>{item.value}</div>
              <div style={{fontSize:'10px',color:C.gray3,marginTop:'2px'}}>{item.sub}</div>
            </div>
          ))}
        </div>

        {/* 패키지 */}
        <div style={{fontSize:'14px',fontWeight:800,color:C.navy,marginBottom:'10px'}}>
          충전 패키지
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',marginBottom:'14px'}}>
          {PACKAGES.map(pkg=>{
            const isSel = selected===pkg.price
            return (
              <button key={pkg.price} onClick={()=>setSelected(isSel?null:pkg.price)}
                style={{position:'relative',borderRadius:'14px',padding:'14px',textAlign:'left',
                  cursor:'pointer',transition:'all 0.15s',fontFamily:'inherit',
                  border:`2px solid ${isSel?pkg.accent:C.gray2}`,
                  background:isSel?`${pkg.accent}0d`:C.white,
                  gridColumn:pkg.highlight?'span 2':'span 1',
                  boxShadow:isSel?`0 4px 20px ${pkg.accent}25`:SHADOW}}>
                {pkg.label&&(
                  <div style={{position:'absolute',top:'-10px',left:'12px'}}>
                    <span style={{padding:'2px 10px',borderRadius:'99px',fontSize:'10px',
                      fontWeight:800,background:pkg.accent,color:C.white}}>
                      {pkg.label}
                    </span>
                  </div>
                )}
                <div style={{display:'flex',
                  flexDirection:pkg.highlight?'row':'column',
                  alignItems:pkg.highlight?'center':'flex-start',
                  justifyContent:pkg.highlight?'space-between':'flex-start'}}>
                  <div>
                    <div style={{fontSize:'11px',color:C.gray3,marginBottom:'4px'}}>
                      {fmt(pkg.price)}원
                    </div>
                    <div style={{fontSize:pkg.highlight?'28px':'22px',fontWeight:900,color:pkg.accent,
                      letterSpacing:'-1px'}}>
                      {fmt(pkg.points)}P
                    </div>
                  </div>
                  <div style={{textAlign:pkg.highlight?'right':'left',marginTop:pkg.highlight?0:'8px'}}>
                    <div style={{fontSize:'11px',color:C.gray3,textDecoration:'line-through',
                      marginBottom:'3px'}}>기본 {fmt(pkg.base)}P</div>
                    <div style={{display:'inline-flex',padding:'3px 8px',borderRadius:'99px',
                      background:`${pkg.accent}15`,border:`1px solid ${pkg.accent}30`,
                      fontSize:'11px',fontWeight:800,color:pkg.accent}}>
                      {pkg.bonusRate}
                    </div>
                  </div>
                </div>
                {isSel&&(
                  <div style={{position:'absolute',top:'10px',right:'10px',
                    width:'20px',height:'20px',borderRadius:'50%',
                    background:pkg.accent,display:'flex',alignItems:'center',justifyContent:'center'}}>
                    <Check size={12} color={C.white}/>
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {/* 선택 요약 */}
        {selected!==null&&selectedPkg&&(
          <div style={{marginBottom:'14px',borderRadius:'14px',padding:'16px',
            background:C.white,border:`1px solid ${C.gray1}`,boxShadow:SHADOW}}>
            <div style={{fontSize:'13px',fontWeight:800,color:C.navy,marginBottom:'12px'}}>
              선택한 패키지 요약
            </div>
            {[
              {label:'기본 포인트',value:`${fmt(selectedPkg.base)}P`,color:C.dark},
              {label:'충전 보너스',value:`+${fmt(selectedPkg.bonus)}P`,color:C.green},
              {label:'신규 개업 보너스 (+10%)',value:`+${fmt(firstBonus)}P`,color:'#d97706'},
            ].map((row,i)=>(
              <div key={i} style={{display:'flex',justifyContent:'space-between',
                fontSize:'13px',marginBottom:'8px'}}>
                <span style={{color:C.gray4}}>{row.label}</span>
                <span style={{fontWeight:700,color:row.color}}>{row.value}</span>
              </div>
            ))}
            <div style={{borderTop:`1px solid ${C.gray1}`,paddingTop:'12px',
              display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{fontWeight:800,color:C.navy}}>최종 지급 포인트</span>
              <span style={{fontSize:'24px',fontWeight:900,color:C.purple,letterSpacing:'-1px'}}>
                {fmt(totalPoints)}P
              </span>
            </div>
            <div style={{marginTop:'8px',fontSize:'11px',color:C.gray3,
              padding:'8px 12px',borderRadius:'10px',background:C.gray1}}>
              소진 기한: 결제일로부터 1년 이내
            </div>
          </div>
        )}

        {/* 계좌 정보 */}
        <div style={{borderRadius:'14px',padding:'18px',marginBottom:'10px',
          background:C.white,border:`1px solid ${C.gray1}`,boxShadow:SHADOW}}>
          <div style={{fontSize:'12px',fontWeight:700,color:C.gray3,
            letterSpacing:'0.5px',marginBottom:'12px'}}>입금 계좌 정보</div>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'10px'}}>
            <div>
              <div style={{fontSize:'11px',color:C.gray3,marginBottom:'4px'}}>
                {ACCOUNT_BANK} · {ACCOUNT_HOLDER}
              </div>
              <div style={{fontSize:'22px',fontWeight:900,color:C.navy,letterSpacing:'0.5px'}}>
                {ACCOUNT}
              </div>
            </div>
            <button onClick={handleCopy}
              style={{display:'flex',alignItems:'center',gap:'5px',padding:'10px 16px',
                borderRadius:'10px',border:`1px solid ${copied?'#86efac':C.gray2}`,
                cursor:'pointer',fontFamily:'inherit',fontSize:'12px',fontWeight:700,
                background:copied?'#f0fdf4':C.gray1,
                color:copied?'#16a34a':C.gray4}}>
              {copied?<Check size={14}/>:<Copy size={14}/>}
              {copied?'복사됨':'복사'}
            </button>
          </div>
          <div style={{fontSize:'12px',color:C.gray3,padding:'10px 12px',
            borderRadius:'10px',background:C.gray1}}>
            입금 시 닉네임을 메모에 남겨주시면 빠르게 처리돼요
          </div>
        </div>

        {/* 입금 요청 버튼 */}
        {requested ? (
          <div style={{padding:'18px',borderRadius:'14px',background:'#f0fdf4',
            border:'1px solid #86efac',textAlign:'center',marginBottom:'10px',boxShadow:SHADOW}}>
            <div style={{fontSize:'24px',marginBottom:'8px'}}>🎉</div>
            <div style={{fontSize:'14px',fontWeight:800,color:'#16a34a',marginBottom:'4px'}}>
              입금 요청이 등록됐어요!
            </div>
            <div style={{fontSize:'12px',color:C.gray3}}>
              입금 후 카카오톡으로 알려주시면 바로 처리해드릴게요
            </div>
          </div>
        ) : (
          <button onClick={handleRequest} disabled={requesting||!selected}
            style={{width:'100%',height:'54px',borderRadius:'14px',border:'none',
              fontSize:'15px',fontWeight:800,cursor:selected?'pointer':'not-allowed',
              fontFamily:'inherit',marginBottom:'10px',
              display:'flex',alignItems:'center',justifyContent:'center',gap:'8px',
              background:selected?`linear-gradient(135deg,${C.navy},${C.navy2})`:`${C.gray1}`,
              color:selected?C.white:C.gray3,
              boxShadow:selected?'0 6px 24px rgba(26,28,46,0.3)':'none',
              transition:'all 0.15s'}}>
            <Zap size={17}/>
            {requesting?'처리 중...':selected?`${fmt(selected)}원 입금 요청하기`:'패키지를 먼저 선택해주세요'}
          </button>
        )}

        {/* 카카오 */}
        <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer"
          style={{width:'100%',height:'50px',borderRadius:'14px',border:'none',
            fontSize:'14px',fontWeight:800,cursor:'pointer',fontFamily:'inherit',
            marginBottom:'16px',background:'#FEE500',color:'#3C1E1E',
            display:'flex',alignItems:'center',justifyContent:'center',gap:'7px',
            textDecoration:'none',boxSizing:'border-box',
            boxShadow:'0 4px 16px rgba(254,229,0,0.4)'}}>
          <MessageCircle size={17}/>
          입금 확인 요청하기 (카카오톡)
        </a>

        {/* 링크 */}
        <div style={{textAlign:'center',marginBottom:'16px',display:'flex',
          gap:'12px',justifyContent:'center',flexWrap:'wrap'}}>
          {[
            {label:'포인트 상점',href:'/shop',bold:true},
            {label:'포인트 내역',href:'/points/history',bold:true},
            {label:'환불 정책',href:'/refund',bold:false},
            {label:'이용약관',href:'/terms',bold:false},
          ].map((l,i)=>(
            <React.Fragment key={l.href}>
              {i>0&&<span style={{color:C.gray2}}>|</span>}
              <a href={l.href}
                style={{fontSize:'12px',color:l.bold?C.purple:C.gray3,
                  textDecoration:'underline',fontWeight:l.bold?700:400}}>
                {l.label}
              </a>
            </React.Fragment>
          ))}
        </div>

        {/* 안내 */}
        <div style={{borderRadius:'14px',padding:'16px',background:C.white,
          border:`1px solid ${C.gray1}`,boxShadow:SHADOW,marginBottom:'12px'}}>
          <div style={{fontSize:'12px',fontWeight:800,color:C.navy,marginBottom:'10px'}}>
            📌 안내 사항
          </div>
          {[
            '입금 후 카카오톡으로 알려주시면 바로 포인트가 지급됩니다.',
            '포인트 소진 기한은 결제 시점부터 1년 이내이며, 미사용 포인트는 소멸됩니다.',
            '포인트 사용 후에는 환불이 불가합니다. (미사용 시 결제일 7일 이내 환불 가능)',
            '챌린지 상금은 ScoreWiki 내 포인트로 지급되며, 현금 전환은 불가합니다.',
            '만 14세 미만은 법정대리인 동의 후 이용 가능합니다.',
          ].map((t,i)=>(
            <div key={i} style={{display:'flex',gap:'6px',fontSize:'12px',
              color:C.gray4,marginBottom:'6px',alignItems:'flex-start',lineHeight:1.6}}>
              <span style={{color:C.gray2,flexShrink:0}}>·</span>{t}
            </div>
          ))}
        </div>

        {/* 거래 책임 */}
        <div style={{borderRadius:'14px',padding:'16px',background:C.gray1,
          border:`1px solid ${C.gray2}`,fontSize:'11px',color:C.gray4,lineHeight:1.9}}>
          <div style={{fontWeight:800,color:C.navy,marginBottom:'4px'}}>거래 책임 고지</div>
          <div>모든 거래에 대한 책임과 환불, 민원 등은 <b style={{color:C.dark}}>우진에듀랩(WJedulab)</b>에서 진행합니다.</div>
          <div>민원 담당자: 염우진 · woojin052501@gmail.com</div>
          <div style={{marginTop:'4px',color:C.gray3}}>
            우진에듀랩 · 사업자등록번호: 243-09-03290 · 대표자: 염우진<br/>
            © 2026 WJedulab · ScoreWiki
          </div>
        </div>
      </div>
    </div>
  )
}

