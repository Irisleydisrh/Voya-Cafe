/**
 * ============================================================
 * ROUTES - Endpoints de la API
 * Delegan a los servicios de aplicación
 * ============================================================
 */

const express = require('express');
const router = express.Router();

const { 
  AuthService, 
  MenuService, 
  OrderService, 
  ReservationService, 
  ReviewService, 
  SettingsService, 
  ContactService,
  CategoryService,
  TableService,
} = require('../../application/services');

const db = require('../../db');

const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { authLimiter } = require('../../../config/security');

// ============ AUTH ============
router.post('/auth/login', authLimiter, async (req, res) => {
  try {
    const { user, token } = await AuthService.login(req.body.email, req.body.password);
    
    // Set httpOnly cookie — secure in production, sameSite lax for CSRF protection
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days (matches JWT_EXPIRES_IN)
      path: '/',
    });
    
    // Return user WITHOUT token (cookie handles auth)
    // Keep returning token for backward compatibility during transition
    res.json({ user, token });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

router.post('/auth/logout', async (req, res) => {
  res.clearCookie('token', { path: '/' });
  res.json({ success: true, message: 'Sesión cerrada' });
});

router.get('/auth/me', authMiddleware, async (req, res) => {
  try {
    const user = await AuthService.getMe(req.user.id);
    res.json(user);
  } catch (error) {
    res.status(401).json({ error: 'Sesión inválida' });
  }
});

// ============ AUTH - Password Recovery (Email) ============
router.post('/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email requerido' });
    }
    const result = await AuthService.forgotPassword(email);
    res.json(result);
  } catch (error) {
    console.error('Forgot password error:', error.message);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

router.post('/auth/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token y nueva contraseña requeridos' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }
    const result = await AuthService.resetPassword(token, newPassword);
    res.json(result);
  } catch (error) {
    console.error('Reset password error:', error.message);
    const status = error.message.includes('inválido') || error.message.includes('expira') || error.message.includes('utilizado') ? 400 : 500;
    res.status(status).json({ error: error.message });
  }
});

// ============ CATEGORIES (Público) ============
router.get('/categories', async (req, res) => {
  try {
    const categories = await CategoryService.getAll();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ MENU (Público) ============
router.get('/menu', async (req, res) => {
  try {
    const menu = await MenuService.getAll(req.query);
    res.json(menu);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/menu/featured', async (req, res) => {
  try {
    const items = await MenuService.getFeatured();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ ORDERS (Público) ============
router.post('/orders', async (req, res) => {
  try {
    const order = await OrderService.create(req.body);
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ RESERVATIONS (Público) ============
router.post('/reservations', async (req, res) => {
  try {
    const reservation = await ReservationService.create(req.body);
    res.status(201).json(reservation);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/reservations/availability', async (req, res) => {
  try {
    const { date } = req.query;
    const unavailable = await ReservationService.getAvailability(date);
    res.json({ unavailable });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ REVIEWS (Público) ============
router.post('/reviews', async (req, res) => {
  try {
    const review = await ReviewService.create(req.body);
    res.status(201).json(review);
  } catch (error) {
    console.error("📝 Error creating review:", error.message);
    res.status(400).json({ error: error.message });
  }
});

router.get('/reviews', async (req, res) => {
  try {
    const { dish_id, all } = req.query;
    if (dish_id) {
      const reviews = await ReviewService.getByMenuItem(dish_id);
      res.json(reviews);
    } else if (all === 'true') {
      // Devolver todas las reseñas aprobadas (para página pública de reseñas)
      const reviews = await ReviewService.getAllApproved();
      res.json(reviews);
    } else {
      res.json([]);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ SETTINGS (Público) ============
router.get('/settings', async (req, res) => {
  try {
    const settings = await SettingsService.getAll();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ CONTACT (Público) ============
router.post('/contact', async (req, res) => {
  try {
    const message = await ContactService.create(req.body);
    res.status(201).json({ message: 'Mensaje enviado correctamente' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ============ ADMIN ROUTES ============

// Menu Admin
router.get('/admin/menu', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const menu = await MenuService.getAllForAdmin(req.query);
    res.json(menu);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/admin/menu', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const item = await MenuService.create(req.body);
    res.status(201).json(item);
  } catch (error) {
    console.error("❌ Error creating menu item:", error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/admin/menu/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const item = await MenuService.update(parseInt(req.params.id), req.body);
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/admin/menu/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await MenuService.delete(parseInt(req.params.id));
    res.json({ message: 'Plato eliminado' });
  } catch (error) {
    console.error("❌ Error deleting menu item:", error.message);
    console.error("   Stack:", error.stack);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/admin/categories/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await CategoryService.delete(parseInt(req.params.id));
    res.json({ message: 'Categoría eliminada' });
  } catch (error) {
    console.error("❌ Error deleting category:", error.message);
    console.error("   Stack:", error.stack);
    res.status(500).json({ error: error.message });
  }
});

router.put('/admin/menu/reorder', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await MenuService.reorder(req.body.order);
    res.json({ message: 'Orden actualizado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Categories Admin
router.get('/admin/categories', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const categories = await CategoryService.getAllForAdmin();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/admin/categories', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const category = await CategoryService.create(req.body);
    res.status(201).json(category);
  } catch (error) {
    console.error("❌ Error creating category:", error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/admin/categories/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const category = await CategoryService.update(parseInt(req.params.id), req.body);
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Orders Admin
router.get('/admin/orders', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const orders = await OrderService.getAll(req.query);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/admin/orders/:id/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const order = await OrderService.updateStatus(parseInt(req.params.id), req.body.status);
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/admin/orders/stats/summary', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { date } = req.query;
    const stats = await OrderService.getStats(date);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/admin/orders/stats/revenue', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { range = 'week' } = req.query;
    const data = await OrderService.getRevenueStats(range);
    res.json({ data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/admin/orders/stats/by-status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const data = await OrderService.getByStatus();
    res.json({ data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reservations Admin
router.get('/admin/reservations', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const reservations = await ReservationService.getAll(req.query);
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/admin/reservations/:id/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const reservation = await ReservationService.updateStatus(parseInt(req.params.id), req.body.status);
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Settings Admin
router.put('/admin/settings', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const settings = await SettingsService.update(req.body);
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Contact Admin
router.get('/admin/contact', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const messages = await ContactService.getAll();
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reviews Admin
router.get('/admin/reviews', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const reviews = await ReviewService.getAllForAdmin();
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/admin/reviews/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const reviews = await ReviewService.getByMenuItem(parseInt(req.params.id));
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/admin/reviews/:id/approve', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const review = await ReviewService.approve(parseInt(req.params.id));
    res.json(review);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/admin/reviews/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await ReviewService.delete(parseInt(req.params.id));
    res.json({ message: 'Reseña eliminada' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tables Admin - Seed
router.post('/admin/tables/seed', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const result = await TableService.seed();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tables Admin - Stats (métricas)
router.get('/admin/tables/stats', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const stats = await TableService.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tables Admin - List all
router.get('/admin/tables', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const tables = await TableService.getAll();
    res.json(tables);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tables Admin - Update status
router.put('/admin/tables/:id/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const result = await TableService.updateStatus(parseInt(req.params.id), status);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tables Admin - Create
router.post('/admin/tables', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, capacity } = req.body;
    const result = await TableService.create({ name, capacity });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tables Admin - Update
router.put('/admin/tables/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, capacity } = req.body;
    const result = await TableService.update(parseInt(req.params.id), { name, capacity });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tables Admin - Delete
router.delete('/admin/tables/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await TableService.delete(parseInt(req.params.id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Capacity Config - Admin
router.get('/admin/capacity', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const configs = await db.capacityConfig.findAll();
    res.json(configs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/admin/capacity', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { dayOfWeek, timeSlot, maxCapacity, isActive } = req.body;
    const result = await db.capacityConfig.create({ dayOfWeek, timeSlot, maxCapacity, isActive });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/admin/capacity/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { maxCapacity, isActive } = req.body;
    const result = await db.capacityConfig.update(parseInt(req.params.id), { maxCapacity, isActive });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/admin/capacity/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await db.capacityConfig.delete(parseInt(req.params.id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/admin/capacity/seed', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await db.capacityConfig.seed(req.body);
    const configs = await db.capacityConfig.findAll();
    res.json(configs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;