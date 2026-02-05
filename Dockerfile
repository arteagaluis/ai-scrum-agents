# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app

# Instalar dependencias necesarias para compilación nativa si fuera necesario (opcional en este caso)
RUN apk add --no-cache libc6-compat

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar solo dependencias de producción
RUN npm ci --only=production

# Stage 2: Runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Crear usuario no-root por seguridad (igual que en tu ejemplo)
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 expressjs

# Copiar dependencias desde el stage 'deps'
COPY --from=deps --chown=expressjs:nodejs /app/node_modules ./node_modules

# Copiar el código fuente de la aplicación
COPY --chown=expressjs:nodejs . .

# Usar el usuario no-root
USER expressjs

# Exponer el puerto
EXPOSE 4000

ENV PORT=4000
ENV HOSTNAME="0.0.0.0"

# Comando de inicio
CMD ["node", "src/index.js"]
