import axios from "axios";

export function handleApiError(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : "Error inesperado.";
  }

  if (error.code === "ECONNABORTED") {
    return "El servidor tardó demasiado en responder.";
  }

  if (!error.response) {
    return "No se pudo conectar con el servidor.";
  }

  const { status, data } = error.response;
  const detail = (data as { detail?: unknown })?.detail;

  switch (status) {
    case 401:
      return typeof detail === "string" && detail.trim()
        ? detail
        : "La sesión venció. Es necesario iniciar sesión de nuevo.";
    case 403:
      return "Acceso denegado: no tenés permisos para realizar esta acción.";
    case 422:
      if (Array.isArray(detail) && detail[0]?.msg) {
        return String(detail[0].msg);
      }
      return "Los datos enviados no son válidos.";
  }

  if (typeof detail === "string") {
    return detail;
  }

  if (status < 500) {
    return "No se pudo completar la operación.";
  }

  return "Error del servidor. Intentá nuevamente más tarde.";
}
