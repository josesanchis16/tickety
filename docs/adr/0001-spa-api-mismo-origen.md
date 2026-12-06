# ADR 0001: SPA y API en el mismo origen con Sanctum

- Estado: aceptada
- Fecha: 2026-12-05

## Contexto
Tickety tiene un SPA en React y una API en Laravel, Hay que decidir cómo se auteentica la SPA y cómo llega a la API

## Decisión
Servir SPA, API y WebSockets desde el mismo dominio, con Caddy repartiendo `/api` al backend y el resto a la SPA. La autenticación usa cookies de sesión de Sanctum, no tokens guardados en el navegador.

## Consecuencias
- No hace falta CORS entre SPA y API
- Las cookies httpOnly no son accesibles desde JavaScript, lo que reduce el riesgo de robo de sesión (XSS).
- La SPA y la API deben desplegarse bajo el mismo dominio.
- Para integraciones externas habrá que ofrecer tokens aparte.
