/**
 * ============================================================
 * MIDDLEWARE - Control de acceso y validación
 * ============================================================
 */

const { AuthService } = require('../../application/services');

const authMiddleware = async (req, res, next) => {
  try {
    // Try Authorization header first (for API calls), then httpOnly cookie (for browser)
    const authHeader = req.headers.authorization;
    let token = null;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }
    
    if (!token) {
      return res.status(401).json({ error: 'Token requerido' });
    }

    const decoded = await AuthService.validateToken(token);
    
    if (!decoded) {
      return res.status(401).json({ error: 'Token inválido o expirado' });
    }

    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token requerido' });
  }
};

const adminMiddleware = (req, res, next) => {
  if (req.user?.role !== 'admin' && req.user?.role !== 'superadmin') {
    return res.status(403).json({ error: 'Acceso solo para administradores' });
  }
  next();
};

module.exports = { authMiddleware, adminMiddleware };