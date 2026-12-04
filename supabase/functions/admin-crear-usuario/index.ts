// Supabase Edge Function: admin-crear-usuario
// Permite que un ADMIN o REVIEWER activo cree usuarios. La clave de servicio
// (service_role) solo existe dentro de la función; nunca viaja a la app.
// SUPABASE_URL, SUPABASE_ANON_KEY y SUPABASE_SERVICE_ROLE_KEY los inyecta Supabase.
import { createClient } from 'jsr:@supabase/supabase-js@2'

const DEFAULT_ORIGINS = 'capacitor://localhost,https://localhost,http://localhost:5174'

const ROLES = ['ADMIN', 'MEMBER', 'REVIEWER']
const ESTADOS = ['ACTIVE', 'INACTIVE', 'PENDING', 'BLOCKED']

const corsHeaders = (origin: string | null): Record<string, string> => {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
  const allowed = (Deno.env.get('ALLOWED_ORIGINS') ?? DEFAULT_ORIGINS)
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
  if (origin && allowed.includes(origin)) headers['Access-Control-Allow-Origin'] = origin
  return headers
}

const respuesta = (status: number, body: Record<string, unknown>, origin: string | null) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), 'Content-Type': 'application/json' },
  })

Deno.serve(async (req) => {
  const origin = req.headers.get('Origin')
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(origin) })
  if (req.method !== 'POST') return respuesta(405, { error: 'Método no permitido' }, origin)

  try {
    const url = Deno.env.get('SUPABASE_URL')!
    const llamador = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })

    const { data: { user } } = await llamador.auth.getUser()
    if (!user) return respuesta(401, { error: 'Sesión inválida' }, origin)

    const { data: perfil } = await llamador
      .from('usuarios').select('role,status').eq('id', user.id).single()
    if (!perfil || perfil.status !== 'ACTIVE' || !['ADMIN', 'REVIEWER'].includes(perfil.role)) {
      return respuesta(403, { error: 'No tienes permisos para crear usuarios' }, origin)
    }

    const { name, email, password, role, status } = await req.json()
    const nombre = String(name ?? '').trim()
    const correo = String(email ?? '').trim().toLowerCase()
    if (nombre.length < 3) return respuesta(400, { error: 'El nombre debe tener al menos 3 caracteres' }, origin)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return respuesta(400, { error: 'Correo inválido' }, origin)
    if (String(password ?? '').length < 8) {
      return respuesta(400, { error: 'La contraseña debe tener al menos 8 caracteres' }, origin)
    }

    // Solo un ADMIN puede fijar rol/estado. El cliente no puede escribir
    // app_metadata en el registro público; aquí lo hace la service_role.
    const appMetadata: Record<string, string> = {}
    if (perfil.role === 'ADMIN') {
      if (ROLES.includes(role)) appMetadata.perfil_rol = role
      if (ESTADOS.includes(status)) appMetadata.perfil_estado = status
    }

    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data, error } = await admin.auth.admin.createUser({
      email: correo,
      password,
      email_confirm: true,
      user_metadata: { name: nombre },
      app_metadata: Object.keys(appMetadata).length ? appMetadata : undefined,
    })
    if (error) {
      const duplicado = /already|registered|exists/i.test(error.message)
      return respuesta(
        duplicado ? 409 : 400,
        { error: duplicado ? 'Ese correo ya está registrado' : error.message },
        origin,
      )
    }

    return respuesta(201, { id: data.user.id }, origin)
  } catch (e) {
    console.error(e)
    return respuesta(500, { error: 'Error interno' }, origin)
  }
})
