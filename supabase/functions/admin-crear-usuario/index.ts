// Supabase Edge Function: admin-crear-usuario
// Permite que un ADMIN o REVIEWER activo cree usuarios. La clave de servicio
// (service_role) solo existe dentro de la función; nunca viaja a la app.
// SUPABASE_URL, SUPABASE_ANON_KEY y SUPABASE_SERVICE_ROLE_KEY los inyecta Supabase.
import { createClient } from 'jsr:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const respuesta = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const ROLES = ['ADMIN', 'MEMBER', 'REVIEWER']
const ESTADOS = ['ACTIVE', 'INACTIVE', 'PENDING', 'BLOCKED']

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return respuesta(405, { error: 'Método no permitido' })

  try {
    const url = Deno.env.get('SUPABASE_URL')!
    const llamador = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })

    const { data: { user } } = await llamador.auth.getUser()
    if (!user) return respuesta(401, { error: 'Sesión inválida' })

    const { data: perfil } = await llamador
      .from('usuarios').select('role,status').eq('id', user.id).single()
    if (!perfil || perfil.status !== 'ACTIVE' || !['ADMIN', 'REVIEWER'].includes(perfil.role)) {
      return respuesta(403, { error: 'No tienes permisos para crear usuarios' })
    }

    const { name, email, password, role, status } = await req.json()
    const nombre = String(name ?? '').trim()
    const correo = String(email ?? '').trim().toLowerCase()
    if (nombre.length < 3) return respuesta(400, { error: 'El nombre debe tener al menos 3 caracteres' })
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return respuesta(400, { error: 'Correo inválido' })
    if (String(password ?? '').length < 8) return respuesta(400, { error: 'La contraseña debe tener al menos 8 caracteres' })

    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data, error } = await admin.auth.admin.createUser({
      email: correo,
      password,
      email_confirm: true,
      user_metadata: { name: nombre },
    })
    if (error) {
      const duplicado = /already|registered|exists/i.test(error.message)
      return respuesta(duplicado ? 409 : 400, { error: duplicado ? 'Ese correo ya está registrado' : error.message })
    }

    // Si el perfil no se puede actualizar, se deshace el alta para permitir reintentar.
    const deshacerAlta = async () => {
      await admin.auth.admin.deleteUser(data.user.id)
      return respuesta(500, { error: 'No se pudo asignar el rol o el estado al usuario' })
    }

    // Solo un ADMIN puede fijar rol/estado; en otro caso queda MEMBER / PENDING (trigger).
    if (perfil.role === 'ADMIN' && (ROLES.includes(role) || ESTADOS.includes(status))) {
      const cambios: Record<string, string> = {}
      if (ROLES.includes(role)) cambios.role = role
      if (ESTADOS.includes(status)) cambios.status = status
      let actualizado = false
      for (let intento = 0; intento < 4 && !actualizado; intento++) {
        const { data: filas, error: errorPerfil } = await admin
          .from('usuarios').update(cambios).eq('id', data.user.id).select('id')
        if (errorPerfil) return deshacerAlta()
        actualizado = Array.isArray(filas) && filas.length > 0
        if (!actualizado) await new Promise((listo) => setTimeout(listo, 200))
      }
      if (!actualizado) return deshacerAlta()
    }

    return respuesta(201, { id: data.user.id })
  } catch (e) {
    return respuesta(500, { error: 'Error interno', detalle: e instanceof Error ? e.message : String(e) })
  }
})
