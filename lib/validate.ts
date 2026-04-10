// lib/validate.ts (보안 강화 최종본)
// 모든 API Route에서 import해서 사용

import { createClient } from '@supabase/supabase-js'
import { NextRequest } from 'next/server'

// ── 타입 ──────────────────────────────────────────────────────
export type ValidationResult = {
  ok: boolean
  message?: string
  status?: number
}

// ── JWT 인증 (서버에서 직접 유저 검증) ───────────────────────
export async function getVerifiedUser(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return null

  const supabaseUser = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: authHeader } } }
  )
  const { data: { user }, error } = await supabaseUser.auth.getUser()
  if (error || !user) return null
  return user
}

// ── is_banned 체크 (차단된 유저 API 접근 방지) ───────────────
export async function getVerifiedActiveUser(req: NextRequest) {
  const user = await getVerifiedUser(req)
  if (!user) return null

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const { data: profile } = await supabaseAdmin
    .from('profiles').select('is_banned').eq('id', user.id).single()

  if (profile?.is_banned) return null // 차단된 유저 거부
  return user
}

// ── 문자열 검사 ───────────────────────────────────────────────
export function validateString(
  value: unknown,
  field: string,
  options: { min?: number; max?: number; pattern?: RegExp } = {}
): ValidationResult {
  if (typeof value !== 'string') {
    return { ok: false, message: `${field}은 문자열이어야 해요.`, status: 400 }
  }
  const trimmed = value.trim()
  if (options.min && trimmed.length < options.min) {
    return { ok: false, message: `${field}은 ${options.min}자 이상이어야 해요.`, status: 400 }
  }
  if (options.max && trimmed.length > options.max) {
    return { ok: false, message: `${field}은 ${options.max}자 이하여야 해요.`, status: 400 }
  }
  if (options.pattern && !options.pattern.test(trimmed)) {
    return { ok: false, message: `${field}의 형식이 올바르지 않아요.`, status: 400 }
  }
  return { ok: true }
}

// ── 숫자 검사 ─────────────────────────────────────────────────
export function validateNumber(
  value: unknown,
  field: string,
  options: { min?: number; max?: number; integer?: boolean } = {}
): ValidationResult {
  if (typeof value !== 'number' || isNaN(value)) {
    return { ok: false, message: `${field}은 숫자여야 해요.`, status: 400 }
  }
  if (options.integer && !Number.isInteger(value)) {
    return { ok: false, message: `${field}은 정수여야 해요.`, status: 400 }
  }
  if (options.min !== undefined && value < options.min) {
    return { ok: false, message: `${field}은 ${options.min} 이상이어야 해요.`, status: 400 }
  }
  if (options.max !== undefined && value > options.max) {
    return { ok: false, message: `${field}은 ${options.max} 이하여야 해요.`, status: 400 }
  }
  return { ok: true }
}

// ── 화이트리스트 검사 ─────────────────────────────────────────
export function validateWhitelist(
  value: unknown,
  field: string,
  allowed: readonly string[]
): ValidationResult {
  if (typeof value !== 'string' || !allowed.includes(value)) {
    return { ok: false, message: `${field}의 값이 유효하지 않아요.`, status: 400 }
  }
  return { ok: true }
}

// ── XSS / 인젝션 방어 ────────────────────────────────────────
const DANGEROUS_PATTERNS = [
  /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
  /javascript:/gi,
  /on\w+\s*=/gi,
  /data:text\/html/gi,
  /vbscript:/gi,
  /eval\s*\(/gi,
  /expression\s*\(/gi,
]

export function sanitizeInput(value: string): string {
  let result = value
  for (const pattern of DANGEROUS_PATTERNS) {
    result = result.replace(pattern, '')
  }
  return result.trim()
}

export function hasDangerousContent(value: string): boolean {
  return DANGEROUS_PATTERNS.some(p => { p.lastIndex = 0; return p.test(value) })
}

// ── 금지어 필터 ───────────────────────────────────────────────
const FORBIDDEN_WORDS = [
  '섹스','성교','야동','포르노','씨발','개새끼','존나','병신',
]

export function hasForbiddenWords(value: string): boolean {
  const lower = value.toLowerCase()
  return FORBIDDEN_WORDS.some(w => lower.includes(w))
}

// ── Rate limit 헬퍼 (IP 기반 메모리 캐시) ────────────────────
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

export function checkRateLimit(
  key: string,
  maxRequests: number = 10,
  windowMs: number = 60_000
): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(key)

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs })
    return true // 허용
  }

  if (entry.count >= maxRequests) return false // 차단

  entry.count++
  return true // 허용
}
