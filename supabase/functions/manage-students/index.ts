// Creates, resets and removes children's logins. Runs on the server because it needs the service role.
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

// Keep in step with studentEmail in src/backend/supabase.ts.
const studentEmail = (code: string, number: number) => `${code.toLowerCase()}-${number}@students.invalid`

const newPin = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(6)), (n) => n % 10).join('')

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { headers: cors })
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const token = request.headers.get('Authorization')?.replace('Bearer ', '') ?? ''
    const { data: caller } = await admin.auth.getUser(token)
    if (!caller.user) return reply({ error: 'not signed in' }, 401)
    const teacherId = caller.user.id
    const body = await request.json()

    if (body.action === 'add') {
      const names = Array.isArray(body.names)
        ? body.names.filter((n: unknown) => typeof n === 'string').map((n: string) => n.trim().slice(0, 60)).filter(Boolean)
        : []
      if (!names.length || names.length > 60) return reply({ error: 'send 1 to 60 names' }, 400)
      const { data: room } = await admin
        .from('classes').select('id, code').eq('id', body.classId).eq('teacher_id', teacherId).maybeSingle()
      if (!room) return reply({ error: 'not your class' }, 403)
      const { data: last } = await admin
        .from('students').select('number').eq('class_id', room.id).order('number', { ascending: false }).limit(1)
      let number = last?.[0]?.number ?? 0
      const added = []
      for (const name of names) {
        number++
        const pin = newPin()
        const { data, error } = await admin.auth.admin.createUser({
          email: studentEmail(room.code, number), password: pin, email_confirm: true,
        })
        if (error) throw error
        const { error: insertError } = await admin
          .from('students').insert({ id: data.user.id, class_id: room.id, number, name })
        if (insertError) {
          await admin.auth.admin.deleteUser(data.user.id)
          throw insertError
        }
        added.push({ number, name, pin })
      }
      return reply(added)
    }

    const { data: student } = await admin
      .from('students').select('id, classes!inner(teacher_id)')
      .eq('id', body.studentId).eq('classes.teacher_id', teacherId).maybeSingle()
    if (!student) return reply({ error: 'not your student' }, 403)

    if (body.action === 'reset-pin') {
      const pin = newPin()
      const { error } = await admin.auth.admin.updateUserById(student.id, { password: pin })
      if (error) throw error
      return reply({ pin })
    }
    if (body.action === 'remove') {
      // Removing the login also removes the child's row and progress.
      const { error } = await admin.auth.admin.deleteUser(student.id)
      if (error) throw error
      return reply({ ok: true })
    }
    return reply({ error: 'unknown action' }, 400)
  } catch (error) {
    console.error(error)
    return reply({ error: 'failed' }, 500)
  }
})
