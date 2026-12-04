export type StudentProfile = {
  firstName: string
  lastName: string
  name: string
  email: string
  phone?: string
  gender?: string
  domain?: string
  college?: string
  stage?: string
  joinedAt?: string
}

export type StudentSession = StudentProfile

export const STUDENT_SESSION_KEY = 'yuvexa-student'
export const STUDENT_ACCOUNTS_KEY = 'yuvexa-student-accounts'

function clean(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function buildName(firstName: string, lastName: string, fallback: string) {
  const combined = [firstName, lastName].filter(Boolean).join(' ').trim()
  return combined || fallback
}

function normalizeProfile(input: Partial<StudentProfile>): StudentProfile | null {
  const email = clean(input.email).toLowerCase()
  if (!email) return null

  const fallbackName = clean(input.name) || displayNameFromEmail(email)
  const parts = fallbackName.split(/\s+/).filter(Boolean)
  const firstName = clean(input.firstName) || parts[0] || 'Student'
  const lastName =
    clean(input.lastName) || parts.slice(1).join(' ') || ''

  return {
    firstName,
    lastName,
    name: buildName(firstName, lastName, fallbackName),
    email,
    phone: clean(input.phone) || undefined,
    gender: clean(input.gender) || undefined,
    domain: clean(input.domain) || undefined,
    college: clean(input.college) || undefined,
    stage: clean(input.stage) || undefined,
    joinedAt: clean(input.joinedAt) || undefined,
  }
}

export function readStudentSession(): StudentSession | null {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.localStorage.getItem(STUDENT_SESSION_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as Partial<StudentProfile>
    if (!parsed || typeof parsed !== 'object' || !parsed.email) return null
    return normalizeProfile(parsed)
  } catch {
    return null
  }
}

export function saveStudentSession(session: StudentProfile) {
  try {
    const normalized = normalizeProfile(session)
    if (!normalized) return
    window.localStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(normalized))
  } catch {
    // The demo still works without storage; the portal falls back to its sample student.
  }
}

export function clearStudentSession() {
  try {
    window.localStorage.removeItem(STUDENT_SESSION_KEY)
  } catch {
    // Storage can be unavailable in private or restricted browser contexts.
  }
}

export function readStudentAccounts(): Record<string, StudentProfile> {
  if (typeof window === 'undefined') return {}

  try {
    const raw = window.localStorage.getItem(STUDENT_ACCOUNTS_KEY)
    if (!raw) return {}

    const parsed = JSON.parse(raw) as Record<string, Partial<StudentProfile>>
    if (!parsed || typeof parsed !== 'object') return {}

    return Object.values(parsed).reduce<Record<string, StudentProfile>>((accounts, entry) => {
      const profile = normalizeProfile(entry)
      if (profile) accounts[profile.email] = profile
      return accounts
    }, {})
  } catch {
    return {}
  }
}

export function saveStudentAccount(profile: StudentProfile) {
  try {
    const normalized = normalizeProfile(profile)
    if (!normalized) return

    const accounts = readStudentAccounts()
    accounts[normalized.email] = normalized
    window.localStorage.setItem(STUDENT_ACCOUNTS_KEY, JSON.stringify(accounts))
  } catch {
    // Accounts are a demo convenience; the active session still works without this registry.
  }
}

export function findStudentAccount(email: string) {
  const normalized = email.trim().toLowerCase()
  if (!normalized) return null
  return readStudentAccounts()[normalized] ?? null
}

export function profileFromEmail(email: string): StudentProfile {
  const normalized = email.trim().toLowerCase()
  const name = displayNameFromEmail(normalized)
  const parts = name.split(/\s+/).filter(Boolean)
  return {
    firstName: parts[0] || 'Student',
    lastName: parts.slice(1).join(' '),
    name,
    email: normalized,
    domain: 'Cyber security',
    joinedAt: new Date().toISOString(),
  }
}

export function displayNameFromEmail(email: string) {
  const local = email.split('@')[0] ?? ''
  const words = local.split(/[._-]+/).filter(Boolean)
  if (words.length === 0) return 'Student'

  return words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
