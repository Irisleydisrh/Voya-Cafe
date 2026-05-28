/**
 * ============================================================
 * APPLICATION SERVICES - Lógica de negocio
 * Los servicios usan la capa centralizada de queries (db)
 * ============================================================
 */

const db = require('../../db');
const { LoginDTO, AuthResponseDTO, MenuItemResponseDTO, OrderResponseDTO, ReservationResponseDTO, ReviewResponseDTO, SettingsResponseDTO, CreateOrderDTO, CreateReservationDTO, CreateReviewDTO, ContactDTO } = require('../../application/dtos');

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const emailService = require('../../utils/email');

// ============ AUTH SERVICE ============
class AuthService {
  async login(email, password) {
    const user = await db.adminUsers.findByEmail(email);
    if (!user || !user.active) {
      await db.adminUsers.recordFailedAttempt(email);
      throw new Error('Credenciales inválidas');
    }

    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      const minutesLeft = Math.ceil((new Date(user.lockedUntil) - new Date()) / 60000);
      throw new Error(`Cuenta bloqueada. Intenta en ${minutesLeft} minutos`);
    }

    const valid = bcrypt.compareSync(password, user.passwordHash);
    if (!valid) {
      await db.adminUsers.recordFailedAttempt(email);
      throw new Error('Credenciales inválidas');
    }

    await db.adminUsers.resetFailedAttempts(user.id);

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return new AuthResponseDTO(user, token);
  }

  async validateToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return null;
    }
  }

  async forgotPassword(email) {
    const user = await db.adminUsers.findByEmail(email);

    if (user && user.active) {
      await db.passwordResetTokens.invalidateAllForUser(user.id);
      const token = crypto.randomUUID();
      const expiryHours = parseInt(process.env.PASSWORD_RESET_TOKEN_EXPIRY) || 1;
      const expiresAt = new Date(Date.now() + expiryHours * 60 * 60 * 1000);

      await db.passwordResetTokens.create({ token, adminUserId: user.id, expiresAt });

      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      const resetLink = `${frontendUrl}/admin/reset-password/${token}`;

      try {
        await emailService.sendPasswordResetEmail(user.email, user.name, resetLink);
      } catch (err) {
        console.warn('Email not sent:', err.message);
      }
    }

    return { success: true, message: 'Si el email existe, recibirás un enlace de recuperación' };
  }

  async resetPassword(token, newPassword) {
    const resetToken = await db.passwordResetTokens.findByToken(token);

    if (!resetToken) throw new Error('Token inválido');
    if (resetToken.used) throw new Error('Este enlace ya fue utilizado. Solicita uno nuevo.');
    if (new Date(resetToken.expiresAt) < new Date()) throw new Error('El enlace ha expirado. Solicita uno nuevo.');

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await db.adminUsers.updatePassword(resetToken.adminUserId, passwordHash);
    await db.passwordResetTokens.markAsUsed(resetToken.id);

    const user = resetToken.adminUser;
    const jwtToken = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return new AuthResponseDTO(user, jwtToken);
  }

  async getMe(userId) {
    const user = await db.adminUsers.findById(userId);
    if (!user) throw new Error('Usuario no encontrado');
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };
  }
}

// ============ MENU SERVICE ============
class MenuService {
  async getAll(query) {
    const result = await db.menuItems.findAll(query);
    return { ...result, data: result.data.map(MenuItemResponseDTO.fromEntity) };
  }

  async getAllForAdmin(query) {
    const result = await db.menuItems.findAllForAdmin(query);
    return { ...result, data: result.data.map(MenuItemResponseDTO.fromEntity) };
  }

  async getById(id) {
    const item = await db.menuItems.findById(id);
    return item ? MenuItemResponseDTO.fromEntity(item) : null;
  }

  async getFeatured() {
    const items = await db.menuItems.findFeatured();
    return items.map(MenuItemResponseDTO.fromEntity);
  }

  async create(data) {
    const itemData = {
      categoryId: data.categoryId || (data.category_id ? parseInt(data.category_id) : null),
      name: data.name,
      description: data.description || null,
      price: parseFloat(data.price) || 0,
      imageUrl: data.imageUrl || null,
      isFeatured: data.isFeatured === true || data.isFeatured === 'true',
      isAvailable: data.isAvailable !== false && data.isAvailable !== 'false',
      isVegetarian: data.isVegetarian === true || data.isVegetarian === 'true',
      isVegan: data.isVegan === true || data.isVegan === 'true',
      isGlutenFree: data.isGlutenFree === true || data.isGlutenFree === 'true',
      isSpicy: data.isSpicy === true || data.isSpicy === 'true',
      prepTimeMinutes: data.prepTimeMinutes || data.prep_time_minutes || 15,
    };
    const item = await db.menuItems.create(itemData);
    return MenuItemResponseDTO.fromEntity(item);
  }

  async update(id, data) {
    const item = await db.menuItems.update(id, data);
    return MenuItemResponseDTO.fromEntity(item);
  }

  async delete(id) {
    return db.menuItems.delete(id);
  }

  async reorder(orderIds) {
    return db.menuItems.reorder(orderIds);
  }
}

// ============ ORDER SERVICE ============
class OrderService {
  async create(data) {
    const dto = new CreateOrderDTO(data);
    let subtotal = 0;
    dto.items.forEach(item => { subtotal += item.price * item.quantity; });
    const orderData = { ...dto, subtotal, total: subtotal };
    const order = await db.orders.create(orderData);

    const orderDataForEmail = {
      customerName: data.customer_name,
      customerPhone: data.customer_phone,
      customerEmail: data.customer_email,
      orderNumber: order.orderNumber,
      items: data.items,
      total: order.total,
      orderType: data.order_type,
      notes: data.notes
    };
    emailService.sendOrderConfirmation(orderDataForEmail).catch(() => {});
    emailService.sendAdminNotificationOrder(orderDataForEmail).catch(() => {});

    return OrderResponseDTO.fromEntity(order);
  }

  async getAll(filters) {
    const orders = await db.orders.findAll(filters);
    return orders.map(OrderResponseDTO.fromEntity);
  }

  async getById(id) {
    const order = await db.orders.findById(id);
    return order ? OrderResponseDTO.fromEntity(order) : null;
  }

  async updateStatus(id, status) {
    const order = await db.orders.updateStatus(id, status);
    return OrderResponseDTO.fromEntity(order);
  }

  async getStats(date) {
    return db.orders.getStats(date);
  }

  async getRevenueStats(range) {
    return db.orders.getRevenueStats(range);
  }

  async getByStatus() {
    const result = await db.orders.getByStatus();
    const statusLabels = {
      pending: 'Pendiente', confirmed: 'Confirmado', preparing: 'Preparando',
      ready: 'Listo', delivered: 'Entregado', cancelled: 'Cancelado'
    };
    return result.map(r => ({ ...r, status_label: statusLabels[r.status] || r.status }));
  }
}

// ============ RESERVATION SERVICE ============
class ReservationService {
  async create(data) {
    const errors = CreateReservationDTO.validate(data);
    if (errors.length > 0) throw new Error(errors.join(', '));

    const reservationDate = new Date(data.reservation_date);
    const dayOfWeek = reservationDate.getDay();
    const timeSlot = data.reservation_time;

    const capacityConfig = await db.capacityConfig.findByDayAndTime(dayOfWeek, timeSlot);
    const maxCapacity = capacityConfig?.maxCapacity || 40;

    const existingReservations = await db.reservations.findByDateTime(data.reservation_date, data.reservation_time);
    const totalCapacity = existingReservations.reduce((sum, r) => sum + r.partySize, 0);
    const newPartySize = parseInt(data.party_size);

    if (totalCapacity + newPartySize > maxCapacity) throw new Error('RESTAURANTE_LLENO');

    const partySize = data.party_size;
    const availableTable = await db.tables.findAvailable(partySize);
    if (availableTable) {
      await db.tables.updateStatus(availableTable.id, 'reserved');
    }

    const reservation = await db.reservations.create({
      customerName: data.customer_name,
      customerPhone: data.customer_phone,
      customerEmail: data.customer_email,
      partySize: data.party_size,
      reservationDate: new Date(data.reservation_date),
      reservationTime: data.reservation_time,
      tableId: availableTable?.id || null,
      notes: data.notes,
      status: 'confirmed'
    });

    const reservationData = {
      customerName: data.customer_name, customerPhone: data.customer_phone,
      customerEmail: data.customer_email, reservationDate: data.reservation_date,
      reservationTime: data.reservation_time, partySize: data.party_size, notes: data.notes
    };
    emailService.sendReservationConfirmation(reservationData).catch(() => {});
    emailService.sendAdminNotificationReservation(reservationData).catch(() => {});

    return ReservationResponseDTO.fromEntity(reservation);
  }

  async getAll(filters) {
    const reservations = await db.reservations.findAll(filters);
    return reservations.map(ReservationResponseDTO.fromEntity);
  }

  async getAvailability(date) {
    return db.reservations.getAvailability(date);
  }

  async updateStatus(id, status) {
    const reservation = await db.reservations.findById(id);
    if (status === 'cancelled' && reservation?.tableId) {
      await db.tables.updateStatus(reservation.tableId, 'free');
    }
    const updated = await db.reservations.updateStatus(id, status);
    return ReservationResponseDTO.fromEntity(updated);
  }
}

// ============ REVIEW SERVICE ============
class ReviewService {
  async create(data) {
    const errors = CreateReviewDTO.validate(data);
    if (errors.length > 0) throw new Error(errors.join(', '));

    const dto = new CreateReviewDTO(data);
    const review = await db.reviews.create({
      menuItemId: dto.menuItemId,
      rating: dto.rating,
      comment: dto.comment,
      customerName: dto.customerName,
      customerEmail: dto.customerEmail,
      approved: false
    });
    return ReviewResponseDTO.fromEntity(review);
  }

  async getByMenuItem(menuItemId) {
    const reviews = await db.reviews.findByMenuItem(menuItemId);
    return reviews.map(ReviewResponseDTO.fromEntity);
  }

  async getAllForAdmin() {
    const reviews = await db.reviews.findAllForAdmin();
    return reviews.map(ReviewResponseDTO.fromEntity);
  }

  async approve(id) {
    return db.reviews.approve(id);
  }

  async delete(id) {
    return db.reviews.delete(id);
  }

  async getAllApproved() {
    const reviews = await db.reviews.findAllApproved();
    return reviews.map(ReviewResponseDTO.fromEntity);
  }
}

// ============ SETTINGS SERVICE ============
class SettingsService {
  async getAll() {
    const settings = await db.settings.findAll();
    return SettingsResponseDTO.fromEntity(settings);
  }

  async update(data) {
    await db.settings.updateMany(data);
    return this.getAll();
  }
}

// ============ CONTACT SERVICE ============
class ContactService {
  async create(data) {
    const errors = ContactDTO.validate(data);
    if (errors.length > 0) throw new Error(errors.join(', '));
    return db.contact.create({ name: data.name, email: data.email, message: data.message });
  }

  async getAll() {
    return db.contact.findAll();
  }
}

// ============ CATEGORY SERVICE ============
class CategoryService {
  async getAll(activeOnly = true) {
    return db.categories.findAll(activeOnly);
  }

  async getAllForAdmin() {
    return db.categories.findAll(false);
  }

  async create(data) {
    const { name, slug, icon, displayOrder, active } = data;
    const categoryData = {
      name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      icon: icon || '',
      sortOrder: displayOrder || 0,
      active: active !== undefined ? active : true
    };
    return db.categories.create(categoryData);
  }

  async update(id, data) {
    const { name, icon, displayOrder, active } = data;
    return db.categories.update(id, {
      ...(name && { name }),
      ...(icon !== undefined && { icon }),
      ...(displayOrder !== undefined && { sortOrder: displayOrder }),
      ...(active !== undefined && { active })
    });
  }

  async delete(id) {
    return db.categories.delete(id);
  }
}

// ============ TABLE SERVICE ============
class TableService {
  async seed() {
    const tables = [
      { name: 'Mesa 1', capacity: 2, status: 'free' },
      { name: 'Mesa 2', capacity: 2, status: 'free' },
      { name: 'Mesa 3', capacity: 4, status: 'free' },
      { name: 'Mesa 4', capacity: 4, status: 'free' },
      { name: 'Mesa 5', capacity: 6, status: 'free' },
      { name: 'Mesa 6', capacity: 6, status: 'free' },
      { name: 'Mesa 7', capacity: 8, status: 'free' },
      { name: 'Mesa 8', capacity: 10, status: 'free' }
    ];
    await db.tables.seed(tables);
    return { message: 'Mesas inicializadas' };
  }

  async getStats() {
    return db.tables.countByStatus();
  }

  async getAll() {
    return db.tables.findAll();
  }

  async updateStatus(id, status) {
    return db.tables.updateStatus(id, status);
  }

  async create(data) {
    return db.tables.create(data);
  }

  async update(id, data) {
    return db.tables.update(id, data);
  }

  async delete(id) {
    return db.tables.delete(id);
  }
}

module.exports = {
  AuthService: new AuthService(),
  MenuService: new MenuService(),
  OrderService: new OrderService(),
  ReservationService: new ReservationService(),
  ReviewService: new ReviewService(),
  SettingsService: new SettingsService(),
  ContactService: new ContactService(),
  CategoryService: new CategoryService(),
  TableService: new TableService(),
};
