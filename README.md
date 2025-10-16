# API REST con Autenticación JWT

## Descripción
API REST desarrollada con Node.js y Express que implementa autenticación mediante JSON Web Tokens (JWT). Incluye endpoints protegidos y sistema de login.

## Características
- ✅ Autenticación JWT
- ✅ Endpoints protegidos
- ✅ Hash de contraseñas con bcrypt
- ✅ Variables de entorno
- ✅ Manejo de errores
- ✅ Respuestas estandarizadas

## Instrucciones de Instalación

### 1. Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd jwt-auth-api


Endpoints
Públicos
Health Check
GET /health

Verifica el estado de la API

Login
POST /login

Body: {"email": "usuario@ejemplo.com", "password": "password"}

Registro
POST /register

Body: {"email": "nuevo@email.com", "password": "123456", "name": "Nuevo Usuario"}

Protegidos (requieren token JWT)
Obtener usuarios
GET /users

Headers: Authorization: Bearer <token>

Obtener usuario por ID
GET /users/:id

Headers: Authorization: Bearer <token>

Actualizar usuario
PUT /users/:id

Headers: Authorization: Bearer <token>

Eliminar usuario
DELETE /users/:id

Headers: Authorization: Bearer <token>

Ejemplos de Uso
1. Login
bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"usuario@ejemplo.com","password":"password"}'
2. Acceder a endpoint protegido
bash
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer tu_token_jwt_aqui"
Variables de Entorno
JWT_SECRET: Clave secreta para JWT

PORT: Puerto del servidor (default: 3000)

Estructura del Proyecto
text
jwt-auth-api/
├── config/
│   └── database.js
├── middleware/
│   └── auth.js
├── models/
│   └── User.js
├── routes/
│   └── users.js
├── .env
├── .env.example
├── app.js
├── package.json
└── README.md
Tecnologías Utilizadas
Node.js

Express.js

JWT (jsonwebtoken)

bcryptjs

dotenv

Notas
El token JWT expira en 30 segundos para pruebas

Las contraseñas se almacenan hasheadas

Usa siempre HTTPS en producción

text

## Paso 8: Probar la Aplicación Localmente

### 8.1 Ejecutar la aplicación
```bash
npm run dev
8.2 Probar los endpoints
Health Check:

bash
curl http://localhost:3000/health
Login:

bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"usuario@ejemplo.com","password":"password"}'
Registro (opcional):

bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{"email":"nuevo@email.com","password":"123456","name":"Nuevo Usuario"}'