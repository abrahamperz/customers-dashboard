# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/).

## [v0.2.1]

- **Fix**: `GET /customers` devolvía `200` con un array vacío (`[]`) sin
  indicar nada cuando el filtro/búsqueda no encontraba resultados. Ahora
  la respuesta es `{ message, data }`: `message` es `"No customers found"`
  cuando `data` queda vacío, o `"Customers retrieved successfully"` en
  caso contrario. Sigue siendo `200` (una lista vacía no es un error).
- **Fix**: el buscador del frontend no dejaba escribir — un efecto de
  sincronización leía su propio estado interno (`local`) como
  dependencia, así que cada tecla pulsada disparaba el efecto, que la
  revertía de inmediato.
- `CustomersStore.errorStatus` expone el status code HTTP (o
  `"network"`/`"timeout"`) del error, no solo el mensaje.
- Paginación: 10 clientes por página, con controles Anterior/Siguiente.
  La tabla mantiene la misma altura en todas las páginas (filas de
  relleno invisibles en la última página parcial, para que no "salte").
- Rediseño de la tabla de escritorio: contenedor con borde, encabezado
  con fondo, hover por fila, avatar con iniciales, botón "Ver detalle"
  como pill.
- Rediseño del modal de detalle: avatar + nombre + estado como
  cabecera, el resto de los campos (email, fecha, id) agrupados abajo.
- Los filtros de estado ahora son una grilla 2x2 en mobile (antes
  quedaban 3 en una fila y 1 suelto en la siguiente).

## [v0.2.0] — Frontend

- Dashboard de clientes en SvelteKit (Svelte 5 + Tailwind v4): tabla en
  desktop / cards en mobile, filtro por estado con contador, búsqueda
  por nombre/email que ignora acentos, estados de carga/error/vacío, y
  modal "Ver detalle".
- `src/routes/api/customers/+server.ts` proxea al backend añadiendo
  `X-API-Key` solo del lado del servidor; el navegador nunca ve la key.
- Patrón modular: `lib/components/ui` (genéricos) + `lib/features/customers`
  (los compone).

## [v0.1.0] — Backend

- API con Fastify: `GET /customers` (filtro por estado y búsqueda),
  `GET /customers/:id`, `GET /health`, Swagger en `/docs`.
- Autenticación por header `X-API-Key`, comparado contra un hash
  sha256 (`API_KEY_HASH`) con `timingSafeEqual`; la clave en texto
  plano nunca se guarda en el servidor.
- CORS restringido, `helmet`, timeouts, y rate limiting (100 req/min,
  respaldado en Redis) con `429` + `Retry-After`.
- Los clientes se persisten en Postgres y se cachean en Redis (TTL
  60s); si Redis cae se sirve desde Postgres, y si Postgres cae pero
  hay caché vigente se sigue respondiendo; si ambos fallan, `503`.

## [v0.0.4] — Postgres

- Contenedor `postgres:16-alpine` con el esquema de `customers` y la
  siembra de 25 registros (`postgres/init.sql`), fuente única que
  también reutilizan los tests del backend vía `pg-mem`.

## [v0.0.0] — Redis + esqueleto

- Contenedor de Redis, `docker-compose.yml` base, y los workflows de
  CI (lint, format, typecheck, `npm audit`, tests) y Release.
