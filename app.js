require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 10000; // Render usa puerto 10000

// Middleware para parsear JSON
app.use(express.json());

// Datos de ejemplo (en producción usarías una base de datos)
let users = [
  {
    id: 1,
    email: 'usuario@ejemplo.com',
    // La contraseña es "password" hasheada
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    name: 'Usuario Ejemplo',
    role: 'user'
  },
  {
    id: 2,
    email: 'admin@ejemplo.com',
    // La contraseña es "admin123" hasheada
    password: '$2a$10$r4z5c2G8b8p8G8b8p8G8b.8b8p8G8b8p8G8b8p8G8b8p8G8b8p8G8b',
    name: 'Administrador',
    role: 'admin'
  }
];

// Middleware de autenticación JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Formato: Bearer TOKEN

  if (!token) {
    return res.status(401).json({ 
      success: false,
      error: 'Token de acceso requerido' 
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ 
        success: false,
        error: 'Token inválido o expirado' 
      });
    }
    req.user = user;
    next();
  });
};

// ==================== ENDPOINTS PÚBLICOS ====================

// Ruta raíz - Página de bienvenida
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚀 Bienvenido a la API de Autenticación JWT',
    version: '1.0.0',
    description: 'API REST con autenticación JWT implementada en Node.js y Express',
    endpoints: {
      public: {
        'GET /': 'Esta página de bienvenida',
        'GET /health': 'Verificar estado de la API',
        'POST /login': 'Autenticar usuario y obtener token JWT',
        'POST /register': 'Registrar nuevo usuario (opcional)'
      },
      protected: {
        'GET /users': 'Obtener todos los usuarios (requiere token)',
        'GET /users/:id': 'Obtener usuario por ID (requiere token)',
        'PUT /users/:id': 'Actualizar usuario (requiere token)',
        'DELETE /users/:id': 'Eliminar usuario (requiere token)'
      }
    },
    instructions: {
      login: 'Usa POST /login con {"email":"usuario@ejemplo.com","password":"password"}',
      protected_routes: 'Usa header: Authorization: Bearer <token_jwt>'
    },
    timestamp: new Date().toISOString()
  });
});

// Health Check
app.get('/health', (req, res) => {
  res.json({ 
    success: true,
    status: 'OK', 
    message: 'API funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    port: process.env.PORT
  });
});

// Endpoint de Login
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('Intento de login para:', email);

    // Validar campos requeridos
    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        error: 'Email y contraseña son requeridos' 
      });
    }

    // Buscar usuario
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ 
        success: false,
        error: 'Credenciales inválidas' 
      });
    }

    // Verificar contraseña
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ 
        success: false,
        error: 'Credenciales inválidas' 
      });
    }

    // Generar token JWT (válido por 30 segundos para prueba)
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email,
        name: user.name,
        role: user.role
      }, 
      process.env.JWT_SECRET,
      { expiresIn: '30s' } // En producción usar '1h' o '24h'
    );

    res.json({
      success: true,
      message: 'Login exitoso',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      expiresIn: '30 segundos'
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error interno del servidor' 
    });
  }
});

// Endpoint de registro (opcional, para testing)
app.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ 
        success: false,
        error: 'Todos los campos son requeridos' 
      });
    }

    // Verificar si el usuario ya existe
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        error: 'El usuario ya existe' 
      });
    }

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear nuevo usuario
    const newUser = {
      id: users.length + 1,
      email,
      password: hashedPassword,
      name,
      role: 'user'
    };

    users.push(newUser);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error interno del servidor' 
    });
  }
});

// ==================== ENDPOINTS PROTEGIDOS ====================

// GET /users - Listar todos los usuarios (protegido)
app.get('/users', authenticateToken, (req, res) => {
  console.log('Usuario autenticado:', req.user);
  
  const usersWithoutPassword = users.map(user => ({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role
  }));
  
  res.json({
    success: true,
    message: 'Lista de usuarios obtenida exitosamente',
    users: usersWithoutPassword,
    count: usersWithoutPassword.length
  });
});

// GET /users/:id - Obtener usuario por ID (protegido)
app.get('/users/:id', authenticateToken, (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ 
      success: false,
      error: 'Usuario no encontrado' 
    });
  }

  res.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }
  });
});

// PUT /users/:id - Actualizar un usuario (protegido)
app.put('/users/:id', authenticateToken, (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ 
      success: false,
      error: 'Usuario no encontrado' 
    });
  }

  // Solo permitir actualizar si es el mismo usuario o es admin
  if (req.user.id !== userId && req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false,
      error: 'No tienes permisos para actualizar este usuario' 
    });
  }

  const { name, email } = req.body;
  
  // Validar datos
  if (name) users[userIndex].name = name;
  if (email) {
    // Verificar que el email no esté en uso por otro usuario
    const emailExists = users.some(u => u.email === email && u.id !== userId);
    if (emailExists) {
      return res.status(400).json({ 
        success: false,
        error: 'El email ya está en uso' 
      });
    }
    users[userIndex].email = email;
  }

  res.json({
    success: true,
    message: 'Usuario actualizado exitosamente',
    user: {
      id: users[userIndex].id,
      email: users[userIndex].email,
      name: users[userIndex].name,
      role: users[userIndex].role
    }
  });
});

// DELETE /users/:id - Eliminar un usuario (protegido)
app.delete('/users/:id', authenticateToken, (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ 
      success: false,
      error: 'Usuario no encontrado' 
    });
  }

  // Solo admin puede eliminar usuarios
  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false,
      error: 'No tienes permisos para eliminar usuarios' 
    });
  }

  const deletedUser = users.splice(userIndex, 1)[0];

  res.json({
    success: true,
    message: 'Usuario eliminado exitosamente',
    user: {
      id: deletedUser.id,
      email: deletedUser.email,
      name: deletedUser.name,
      role: deletedUser.role
    }
  });
});

// Middleware para rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `Ruta ${req.originalUrl} no encontrada`,
    available_endpoints: {
      public: ['GET /', 'GET /health', 'POST /login', 'POST /register'],
      protected: ['GET /users', 'GET /users/:id', 'PUT /users/:id', 'DELETE /users/:id']
    }
  });
});

// Middleware para manejo de errores
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor'
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log('🚀 Servidor iniciado correctamente');
  console.log(`📍 Puerto: ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
  console.log(`🔐 Login: POST http://localhost:${PORT}/login`);
  console.log('=========================================');
  console.log('Credenciales para prueba:');
  console.log('📧 Email: usuario@ejemplo.com');
  console.log('🔑 Password: password');
  console.log('=========================================');
});

module.exports = app;