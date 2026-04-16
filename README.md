# Frontend - Asistencia Vehicular

Aplicación web para **Talleres** y **Administradores** construida con **Angular 19 + Tailwind CSS**.

## 🏗️ Arquitectura

```
frontend/
├── src/
│   ├── index.html
│   ├── main.ts
│   ├── styles.css
│   ├── app/
│   │   ├── core/
│   │   │   ├── services/
│   │   │   ├── config/
│   │   │   └── interceptors/
│   │   └── features/
│   │       ├── dashboard/
│   │       └── workshops/
│   └── environments/
├── docker/
│   └── Dockerfile
├── nginx-conf/
│   └── default.conf
├── package.json
└── README.md
```

## 🚀 Inicio Rápido

### Local

```bash
npm install
npm start
# http://localhost:4200
```

### Con Docker

```bash
docker build -f docker/Dockerfile -t asistencia-frontend:latest .
docker run -p 80:80 -e API_URL=http://localhost:8000/api asistencia-frontend:latest
```

### Con Docker Compose

```bash
cd ..
docker-compose up frontend backend
```

## 📋 Dependencias

- @angular/core 19.2.0
- @angular/router 19.2.0
- rxjs 7.8.0
- tailwindcss 4.2.2
- typescript 5.8.2

## 🔐 Variables de Entorno

```bash
API_URL=http://localhost:8000/api
ENVIRONMENT=development
```

## 📱 Módulos

- **Auth**: Login / Register
- **Dashboard**: Emergencias, Solicitudes
- **Workshops**: Perfil, Disponibilidad
- **Admin**: Gestión de usuarios y talleres

## 📦 Deployment en AWS

### CloudFront + S3

```bash
npm run build
aws s3 sync dist/asistencia-vehicular-web s3://asistencia-vehicular-web
```

### ECS + Nginx

```bash
docker build -f docker/Dockerfile -t asistencia-frontend:latest .
docker tag asistencia-frontend:latest YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/asistencia-frontend:latest
docker push YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/asistencia-frontend:latest
```

## 📚 Documentación

- [Angular](https://angular.io/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [RxJS](https://rxjs.dev/)
