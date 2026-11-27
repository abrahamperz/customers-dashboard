# customers-dashboard

Dashboard de clientes: SvelteKit (frontend) + Fastify/TypeScript (backend) + Postgres (persistencia) + Redis (caché y rate limit), en 4 contenedores.

## Arquitectura

```
browser ── SvelteKit (frontend, :5173) ── proxy server-side ── Fastify API (backend, :3000) ── Postgres (:5432)
                                                                                    └──────────── Redis (:6379)
```

- El navegador nunca ve la API key: `src/routes/api/customers/+server.ts` la añade en el servidor de SvelteKit.
- El backend expone `/customers`, `/customers/:id`, `/health` y documentación Swagger en `/docs`.
- Los clientes viven en Postgres (`postgres/init.sql` crea la tabla y la siembra con 25 registros).
- Redis cachea `GET /customers` (TTL 60s) y respalda el rate limiting (100 req/min por IP). Si Postgres
  no responde pero hay caché vigente, el backend sigue sirviendo datos; si ambos fallan, responde 503.

## Levantar todo con Docker

```bash
cp .env.example .env   # ajustar API_KEY / API_KEY_HASH / credenciales de Postgres
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- Swagger: http://localhost:3000/docs

## Desarrollo local (sin Docker)

```bash
# Redis + Postgres
docker compose up -d redis postgres

# Backend
cd backend && cp ../.env.example .env && npm install && npm run dev

# Frontend (otra terminal)
cd frontend && cp ../.env.example .env && npm install && npm run dev
```

## Tests y calidad

```bash
cd backend && npm run lint && npm run typecheck && npm test
cd frontend && npm run lint && npm run typecheck && npm test
```

Los tests del backend no requieren Postgres/Redis reales: usan `pg-mem` (ejecutando el mismo
`postgres/init.sql`) e `ioredis-mock`.

## Versionado

El repo avanza en commits etiquetados y publicados como GitHub Release. Ver [CHANGELOG.md](CHANGELOG.md) para el detalle de cada versión.

| Tag | Contenido |
|---|---|
| `v0.0.0` | Redis, docker-compose, CI/CD |
| `v0.0.4` | Postgres (schema + seed de clientes) |
| `v0.1.0` | Backend (API + Swagger + auth + rate limit, persistido en Postgres) |
| `v0.2.0` | Frontend (dashboard SvelteKit) |
| `v0.2.1` | Fixes de frontend (buscador, paginación, rediseño) + `message` en `GET /customers` |
