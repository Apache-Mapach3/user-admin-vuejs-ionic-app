import { ApiError } from '../../domain/exceptions/errors';

interface SupabaseDbError {
  message?: string;
  code?: string;
  status?: number;
}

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
