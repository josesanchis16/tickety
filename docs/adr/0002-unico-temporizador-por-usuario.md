# ADR 0002: Único temporizador por usuario

- Estado: aceptada
- Fecha: 2026-12-05

## Contexto
Un usuario solo puede tener un temporizador en marcha. Si se comprueba en el código y llegan dos peticiones a la vez (doble clic, dos pestañas), ambas pueden pasar la comprobación y crear dos temporizadores.

## Decisión
La garantía la da PostgreSQL, con un índice único parcial sobre `user_id`, aplicando solo a los registros sin hora de fin. Así la base de datos rechaza el segundo temporizador aunque las peticiones sean simultáneas.

## Consecuencias
- El backend es el encargado de capturar el error devolviendo un 409 al frontend.
- La garantía es atómica. No depende de comprobaciones en el código ni de la concurrencia.
- Depende de PostgreSQL (índice parcial) y no es portable a MySQL por falta de estos.
- La regla vive en una migración, no en el código de la app.
