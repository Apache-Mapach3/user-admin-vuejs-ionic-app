import { ApiError } from '../../domain/exceptions/errors';
import { FunctionsHttpError } from '@supabase/supabase-js';

interface SupabaseDbError {
  message?: string;
  code?: string;
  status?: number;
}

const FUNCTION_MESSAGES: Record<number, string> = {
  400: 'Revisa los datos del usuario.',
  401: 'Tu sesión venció. Inicia sesión nuevamente.',
  403: 'No tienes permisos para crear usuarios.',
  409: 'Ese correo ya está registrado.',
  429: 'Demasiados intentos. Espera un momento antes de reintentar.',
};

export const translateSupabaseError = (error: SupabaseDbError): ApiError => {
  if (error.code === '42501' || error.code === 'PGRST301') {
    return new ApiError('No tienes permisos para esta acción.', 403);
  }
  if (error.code === '23505') return new ApiError('Ya existe un registro con ese valor.', 409);
  if (error.code === '23503') {
    return new ApiError('El registro está relacionado con otros datos y no se puede eliminar.', 409);
  }
  if (error.code === 'PGRST116') return new ApiError('No se encontró el registro solicitado.', 404);
  return new ApiError(error.message || 'No se pudo completar la operación con Supabase.', error.status || 500);
};

export const translateFunctionError = async (error: unknown): Promise<ApiError> => {
  if (!(error instanceof FunctionsHttpError)) {
    return new ApiError('No se pudo conectar con la función de creación.', 0);
  }
  const status = error.context.status;
  let message = '';
  try {
    const body = await error.context.json() as { error?: unknown };
    if (typeof body.error === 'string') message = body.error.trim();
  } catch {
    // La respuesta no trae un JSON legible; se usa el mensaje por estado.
  }
  return new ApiError(message || FUNCTION_MESSAGES[status] || 'No se pudo crear el usuario.', status || 500);
};

