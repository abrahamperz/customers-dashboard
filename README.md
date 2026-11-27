# customers-dashboard

Dashboard de clientes: SvelteKit (frontend) + Fastify/TypeScript (backend) + Redis (caché y rate limit), en 3 contenedores.

## Arquitectura

```
browser ── SvelteKit (frontend, :5173) ── proxy server-side ── Fastify API (backend, :3000) ── Redis (:6379)
```

- El navegador nunca ve la API key: `src/routes/api/customers/+server.ts` la añade en el servidor de SvelteKit.
- El backend expone `/customers`, `/customers/:id`, `/health` y documentación Swagger en `/docs`.
- Redis cachea `GET /customers` (TTL 60s) y respalda el rate limiting (100 req/min por IP).

## Levantar todo con Docker

```bash
cp .env.example .env   # ajustar API_KEY / API_KEY_HASH
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- Swagger: http://localhost:3000/docs

## Desarrollo local (sin Docker)

```bash
# Redis
docker compose up -d redis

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

## Versionado

El repo avanza en 3 commits, uno por contenedor, cada uno etiquetado y publicado como GitHub Release:

| Commit | Tag | Contenido |
|---|---|---|
| 1 | `v0.0.0` | Redis, docker-compose, CI/CD |
| 2 | `v0.1.0` | Backend (API + Swagger + auth + rate limit) |
| 3 | `v0.2.0` | Frontend (dashboard SvelteKit) |
