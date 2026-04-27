# Build stage
# Node 20 is required by @tailwindcss/oxide (Tailwind v4+). We use a glibc-based
# image to avoid musl native-binding issues seen on Alpine.
FROM node:20-bookworm-slim AS builder

WORKDIR /app

# Metadatos
LABEL maintainer="Asistencia Vehicular <dev@asistencia-vehicular.com>"
LABEL version="1.0"
LABEL description="Angular Frontend - Sistema de Asistencia Vehicular"

# Instalar dependencias globales
RUN npm install -g @angular/cli@19.2.0

# Copiar package files
COPY package*.json ./

# Instalar dependencias
RUN npm ci

# Copiar código
COPY . .

# Build aplicación
RUN npm run build -- --configuration=production

# Production stage
FROM nginx:alpine

# Instalar curl para healthcheck
RUN apk add --no-cache curl

# Limpiar el contenido por defecto de Nginx (evita "Welcome to nginx")
RUN rm -rf /usr/share/nginx/html/*

# Copiar archivos built desde builder
# Angular (@angular/build:application) deja el build en /dist/<app>/browser
COPY --from=builder /app/dist/asistencia-vehicular-web/browser /usr/share/nginx/html

# Copiar configuración Nginx
COPY nginx-conf/nginx.conf /etc/nginx/nginx.conf
COPY docker/default.conf /etc/nginx/conf.d/default.conf

# Permissions
RUN chmod -R 755 /usr/share/nginx/html

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost || exit 1

# Expose
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
