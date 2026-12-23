# Documentación de Servicios Web — InvenTech API
**Evidencia:** GA7-220501096-AA5-EV03  
**Programa:** Tecnólogo en Análisis y Desarrollo de Software (ADSO) — Ficha 3235899  
**Aprendiz:** Alejandro Florez Arandia  
**URL Base:** `http://localhost:3000`

## 1. Autenticación

| Método | Endpoint | Descripción | Códigos de respuesta |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Registra un nuevo usuario. | `201 Created`, `400 Bad Request` |
| `POST` | `/api/auth/login` | Valida credenciales e inicia sesión. | `200 OK`, `401 Unauthorized` |

**Ejemplo JSON (`POST /api/auth/register`):**
```json
{
  "nombre": "Alejandro",
  "apellido": "Florez",
  "email": "alejandro@ejemplo.com",
  "password": "123"
}