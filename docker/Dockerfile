# Build stage
FROM node:18-alpine AS builder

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

# Copiar archivos built desde builder
COPY --from=builder /app/dist/asistencia-vehicular-web /usr/share/nginx/html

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
