# --- deps ---
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# --- build ---
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# `npm run build` only validates that declared env vars (src/env.ts) are
# present; the real API_KEY is supplied at container start (see
# docker-compose.yml) and overrides this build-time placeholder. Passed
# inline (not ENV) so it never lands in the image's layer metadata.
RUN API_KEY=build-time-placeholder npm run build && npm prune --omit=dev

# --- runtime ---
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
RUN addgroup -S app && adduser -S app -G app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/build ./build
COPY package.json ./
USER app
EXPOSE 3000
CMD ["node", "build"]
