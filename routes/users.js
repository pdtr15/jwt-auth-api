const express = require('express');
const authenticateToken = require('../middleware/auth');
const router = express.Router();

// Datos en memoria (en producción usar base de datos)
let users = [
  {
    id: 1,
    email: 'usuario@ejemplo.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    name: 'Usuario Ejemplo',
    role: 'user'
  }
];

// GET /users - Listar todos los usuarios
router.get('/', authenticateToken, (req, res) => {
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

// GET /users/:id - Obtener usuario por ID
router.get('/:id', authenticateToken, (req, res) => {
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

// PUT /users/:id - Actualizar usuario
router.put('/:id', authenticateToken, (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ 
      success: false,
      error: 'Usuario no encontrado' 
    });
  }

  const { name, email } = req.body;
  
  if (name) users[userIndex].name = name;
  if (email) users[userIndex].email = email;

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

// DELETE /users/:id - Eliminar usuario
router.delete('/:id', authenticateToken, (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ 
      success: false,
      error: 'Usuario no encontrado' 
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

module.exports = router;