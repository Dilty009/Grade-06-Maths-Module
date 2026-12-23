import { AuthError, AuthRetryableFetchError, createClient, type User as AuthUser } from '@supabase/supabase-js'
import { readJson, removeKey, writeJson } from '../lib/storage'
import { readArrival } from './arrival'
import { BackendError, type Backend, type ClassRoom, type Opening, type NewLogin, type Progress, type SavedCharacter, type Student, type User } from './types'

// Children have no email address. Their login name is built from the class code and register number.
// Keep in step with supabase/functions/manage-students/index.ts.
const studentEmail = (classCode: string, number: number) =>
  `${classCode.toLowerCase()}-${number}@students.invalid`

const PROFILE_KEY = 'g6.profile'
const PAGE = 1000

interface ProgressRow {
  student_id: string
  practical: string
  part: string
  stars: number
  feeling: number
  mistakes: number | null
  updated_at: string
}
const toProgress = (r: ProgressRow): Progress => ({
  practical: r.practical, part: r.part, stars: r.stars, feeling: r.feeling, updatedAt: r.updated_at, ...(r.mistakes !== null && { mistakes: r.mistakes }),
})

const CODES: Record<string, BackendError['code']> = {
  invalid_credentials: 'bad-login',
  email_not_confirmed: 'not-confirmed',
  over_email_send_rate_limit: 'too-many',
  over_request_rate_limit: 'too-many',
  weak_password: 'weak-password',
}
const authError = (error: AuthError) =>
  new BackendError(error instanceof AuthRetryableFetchError ? 'offline' : (CODES[error.code ?? ''] ?? 'failed'))

export function createSupabaseBackend(url: string, key: string): Backend {
  // Read before the client starts, because it clears the address.
  const arrival = readArrival(location.hash)
  if (arrival === 'expired') history.replaceState(null, '', location.pathname)
  /** Where the links in our emails lead. Supabase follows it only if it is the project's Site URL or on its list. */
  const here = location.origin + location.pathname
  const db = createClient(url, key)

  function check<T>({ data, error }: { data: T | null; error: unknown }): T {
    if (error || data === null) {
      console.error(error)
      throw new BackendError(navigator.onLine ? 'failed' : 'offline')
    }
    return data
  }

  async function profile(authUser: AuthUser): Promise<User> {
    const rows = check(
      await db.from('students').select('id, name, number, classes(code)').eq('id', authUser.id).returns<
        { id: string; name: string; number: number; classes: { code: string } }[]
      >(),
    )
    const user: User = rows[0]
      ? { role: 'student', id: rows[0].id, name: rows[0].name, number: rows[0].number, classCode: rows[0].classes.code }
      : { role: 'teacher', id: authUser.id }
    writeJson(PROFILE_KEY, user)
    return user
  }

  async function signIn(email: string, password: string) {
    const { data, error } = await db.auth.signInWithPassword({ email, password })
    if (error) throw authError(error)
    return profile(data.user)
  }

  async function manage<T>(body: Record<string, unknown>): Promise<T> {
    return check(await db.functions.invoke<T>('manage-students', { body }))
  }

  return {
    trial: false,
    async restore() {
      // getSession reads the saved session, so a child who logged in before can open the app offline.
      const { data } = await db.auth.getSession()
      const saved = readJson<User | null>(PROFILE_KEY, null)
      if (data.session) return saved?.id === data.session.user.id ? saved : profile(data.session.user)
      return navigator.onLine ? null : saved
    },
    loginStudent: (classCode, number, pin) => signIn(studentEmail(classCode, number), pin),
    loginTeacher: signIn,
    async signUpTeacher(email, password) {
      const { data, error } = await db.auth.signUp({
        email, password, options: { emailRedirectTo: here },
      })
      if (error) throw authError(error)
      // The server hides that an address is taken: it answers as usual, but with no identities and sends no email.
      if (data.user?.identities?.length === 0) {
        return signIn(email, password).catch((e: unknown) => {
          throw e instanceof BackendError && e.code === 'bad-login' ? new BackendError('registered') : e
        })
      }
      if (!data.session || !data.user) throw new BackendError('confirm-email')
      return profile(data.user)
    },
    arrival,
    async resendConfirmation(email) {
      const { error } = await db.auth.resend({ type: 'signup', email, options: { emailRedirectTo: here } })
      if (error) throw authError(error)
    },
    async sendReset(email) {
      const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: here })
      if (error) throw authError(error)
    },
    async setPassword(password) {
      const { error } = await db.auth.updateUser({ password })
      // Choosing the old password again is fine too.
      if (error && error.code !== 'same_password') throw authError(error)
    },
    async logout() {
      removeKey(PROFILE_KEY)
      await db.auth.signOut({ scope: 'local' })
    },
    async myProgress() {
      return check(await db.from('progress').select().returns<ProgressRow[]>()).map(toProgress)
    },
    async saveProgress(rows) {
      const { error } = await db.rpc('save_progress', { rows })
      if (error) throw new BackendError('failed')
    },
    async myOpenings() {
      return check(await db.from('openings').select('country').returns<{ country: number }[]>()).map((o) => o.country)
    },
    async myCharacter(childId) {
      return check(await db.from('characters').select('look, changedAt:changed_at').eq('student_id', childId).returns<SavedCharacter[]>())[0] ?? null
    },
    async saveCharacter(childId, { look, changedAt }) {
      const [kept] = check(await db.rpc('save_character', { p_child: childId, p_look: look, p_changed_at: changedAt })) as { look: SavedCharacter['look']; changed_at: string }[]
      return { look: kept.look, changedAt: kept.changed_at }
    },
    async openings(classId) {
      return check(await db.from('openings').select('studentId:student_id, country').eq('class_id', classId).returns<Opening[]>())
    },
    async setOpening(classId, { studentId, country }, open) {
      const row = { class_id: classId, student_id: studentId, country }
      const table = db.from('openings')
      const { error } = open
        ? await table.upsert(row, { onConflict: 'class_id,student_id,country', ignoreDuplicates: true })
        : await (studentId ? table.delete().eq('student_id', studentId) : table.delete().is('student_id', null)).eq('class_id', classId).eq('country', country)
      if (error) throw new BackendError(navigator.onLine ? 'failed' : 'offline')
    },
    async classes() {
      return check(await db.from('classes').select('id, name, code').order('created_at').returns<ClassRoom[]>())
    },
    async createClass(name) {
      return check(await db.from('classes').insert({ name }).select('id, name, code').single<ClassRoom>())
    },
    async students(classId) {
      return check(
        await db.from('students').select('id, number, name').eq('class_id', classId).order('number').returns<Student[]>(),
      )
    },
    addStudents: (classId, names) => manage<NewLogin[]>({ action: 'add', classId, names }),
    resetPin: async (studentId) => (await manage<{ pin: string }>({ action: 'reset-pin', studentId })).pin,
    removeStudent: async (studentId) => void (await manage({ action: 'remove', studentId })),
    async classProgress(classId) {
      // The server gives at most 1000 rows at a time, and a full class has several thousand.
      const rows: ProgressRow[] = []
      let page: ProgressRow[]
      do {
        page = check(
          await db.from('progress').select('*, students!inner(class_id)').eq('students.class_id', classId)
            .order('student_id').order('practical').order('part').range(rows.length, rows.length + PAGE - 1).returns<ProgressRow[]>(),
        )
        rows.push(...page)
      } while (page.length === PAGE)
      const byStudent: Record<string, Progress[]> = {}
      for (const row of rows) (byStudent[row.student_id] ??= []).push(toProgress(row))
      return byStudent
    },
  }
}
