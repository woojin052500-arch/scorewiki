// lib/validate.ts
// 서버 사이드 공통 유효성 검사 유틸

// ── 타입 ──────────────────────────────────────────────
export type ValidationResult =
  | { ok: true }
  | { ok: false; message: string; status: number }

// ── 문자열 검사 ───────────────────────────────────────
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

// ── 숫자 검사 ─────────────────────────────────────────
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

// ── 화이트리스트 검사 ─────────────────────────────────
export function validateWhitelist(
  value: unknown,
  field: string,
  allowed: readonly string[]
): ValidationResult {
  if (typeof value !== 'string' || !allowed.includes(value)) {
    return {
      ok: false,
      message: `${field}의 값이 유효하지 않아요. (허용: ${allowed.join(', ')})`,
      status: 400,
    }
  }
  return { ok: true }
}

// ── XSS / 인젝션 방어 ────────────────────────────────
const DANGEROUS_PATTERNS = [
  /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
  /javascript:/gi,
  /on\w+\s*=/gi,         // onclick= 등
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
  return DANGEROUS_PATTERNS.some(p => p.test(value))
}

// ── 금지어 필터 ───────────────────────────────────────
const FORBIDDEN_WORDS = [
  '섹스', '성교', '야동', '포르노', '씨발', '개새끼', '존나', '병신',
]

export function hasForbiddenWords(value: string): boolean {
  const lower = value.toLowerCase()
  return FORBIDDEN_WORDS.some(w => lower.includes(w))
}

// ── JWT 인증 유틸 ─────────────────────────────────────
import { createClient } from '@supabase/supabase-js'
import { NextRequest } from 'next/server'

export async function getVerifiedUser(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (!authHeader) return null

  const supabaseUser = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: authHeader } } }
  )
  const { data: { user }, error } = await supabaseUser.auth.getUser()
  if (error || !user) return null
  return user
}
