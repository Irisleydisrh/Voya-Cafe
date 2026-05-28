/**
 * ============================================================
 * CENTRALIZED DATABASE QUERIES
 * 
 * PUNTO ÚNICO DE ACCESO A DATOS — TODAS las queries de la 
 * aplicación pasan por este archivo.
 * 
 * SEGURIDAD:
 * - Logging consistente de todas las operaciones
 * - Manejo de errores uniforme
 * - Sanitización de inputs
 * - Fácil auditoría: un solo archivo para revisar
 * ============================================================
 */

const { prisma } = require('../infrastructure/database');
const { encrypt, decrypt } = require('../utils/encryption');
const { MenuItemQueryDTO } = require('../application/dtos');

// ====================================================================
// SECURITY WRAPPER — envuelve TODAS las queries con logging + errores
// ====================================================================
function dbQuery(operationName, fn) {
  return async (...args) => {
    try {
      if (process.env.NODE_ENV === 'development') {
        console.log(`[DB] ${operationName}`);
      }
      return await fn(...args);
    } catch (error) {
      console.error(`[DB ERROR] ${operationName}:`, error.message);
      // Nunca exponer detalles internos de la BD al cliente
      const safeError = new Error('Error en operación de base de datos');
      safeError.statusCode = 500;
      safeError.original = error;
      throw safeError;
    }
  };
}

// ====================================================================
// CATEGORIES
// ====================================================================
const categories = {
  findAll: dbQuery('categories.findAll', (activeOnly = true) =>
    prisma.category.findMany({
      where: { 
        ...(activeOnly ? { active: true } : {}),
        deletedAt: null
      },
      orderBy: { sortOrder: 'asc' }
    })
  ),

  findById: dbQuery('categories.findById', (id) =>
    prisma.category.findUnique({ where: { id, deletedAt: null } })
  ),

  findBySlug: dbQuery('categories.findBySlug', (slug) =>
    prisma.category.findUnique({ where: { slug, deletedAt: null } })
  ),

  create: dbQuery('categories.create', (data) => {
    // Validar slug único
    if (data.slug) {
      return prisma.category.findUnique({ where: { slug: data.slug } })
        .then(existing => {
          if (existing) {
            data.slug = `${data.slug}-${Date.now()}`;
          }
          return prisma.category.create({ data });
        });
    }
    return prisma.category.create({ data });
  }),

  update: dbQuery('categories.update', (id, data) =>
    prisma.category.update({ where: { id }, data })
  ),

  delete: dbQuery('categories.delete', (id) =>
    prisma.category.update({
      where: { id },
      data: { 
        deletedAt: new Date(),
        active: false
      }
    })
  ),

  findByIdIncludeDeleted: dbQuery('categories.findByIdIncludeDeleted', (id) =>
    prisma.category.findUnique({ where: { id } })
  ),
};

// ====================================================================
// MENU ITEMS
// ====================================================================
const menuItems = {
  findAll: dbQuery('menuItems.findAll', (query = {}) => {
    const q = new MenuItemQueryDTO(query);
    const where = { isAvailable: true, deletedAt: null };
    if (q.category) where.category = { slug: q.category, deletedAt: null };
    if (q.search) {
      where.OR = [
        { name: { contains: q.search, mode: 'insensitive' } },
        { description: { contains: q.search, mode: 'insensitive' } },
      ];
    }
    if (q.featured) where.isFeatured = true;
    if (q.vegetarian) where.isVegetarian = true;
    if (q.vegan) where.isVegan = true;
    if (q.glutenFree) where.isGlutenFree = true;
    if (q.minPrice || q.maxPrice) {
      where.price = {};
      if (q.minPrice) where.price.gte = q.minPrice;
      if (q.maxPrice) where.price.lte = q.maxPrice;
    }

    let orderBy = { sortOrder: 'asc' };
    switch (q.sort) {
      case 'price-asc': orderBy = { price: 'asc' }; break;
      case 'price-desc': orderBy = { price: 'desc' }; break;
      case 'calories': orderBy = { calories: 'asc' }; break;
      case 'popularity': orderBy = [{ isFeatured: 'desc' }, { id: 'desc' }]; break;
    }

    const skip = (q.page - 1) * q.limit;
    return Promise.all([
      prisma.menuItem.findMany({ where, include: { category: true }, orderBy, skip, take: q.limit }),
      prisma.menuItem.count({ where })
    ]).then(([items, total]) => ({
      data: items, page: q.page, limit: q.limit, total,
      hasMore: skip + items.length < total
    }));
  }),

  findAllForAdmin: dbQuery('menuItems.findAllForAdmin', (query = {}) => {
    const q = new MenuItemQueryDTO(query);
    const where = { deletedAt: null };
    if (q.category) where.category = { slug: q.category, deletedAt: null };
    if (q.search) {
      where.OR = [
        { name: { contains: q.search, mode: 'insensitive' } },
        { description: { contains: q.search, mode: 'insensitive' } },
      ];
    }
    const skip = (q.page - 1) * q.limit;
    return Promise.all([
      prisma.menuItem.findMany({ where, include: { category: true }, orderBy: { id: 'desc' }, skip, take: q.limit }),
      prisma.menuItem.count({ where })
    ]).then(([items, total]) => ({
      data: items, page: q.page, limit: q.limit, total,
      hasMore: skip + items.length < total
    }));
  }),

  findById: dbQuery('menuItems.findById', (id) =>
    prisma.menuItem.findUnique({ where: { id }, include: { category: true } })
  ),

  findFeatured: dbQuery('menuItems.findFeatured', () =>
    prisma.menuItem.findMany({
      where: { isAvailable: true, isFeatured: true },
      include: { category: true },
      orderBy: { sortOrder: 'asc' }
    })
  ),

  create: dbQuery('menuItems.create', (data) =>
    prisma.menuItem.findFirst({ orderBy: { sortOrder: 'desc' } })
      .then(maxOrder => prisma.menuItem.create({
        data: { ...data, sortOrder: (maxOrder?.sortOrder || 0) + 1 }
      }))
  ),

  update: dbQuery('menuItems.update', (id, data) =>
    prisma.menuItem.update({ where: { id }, data: { ...data, updatedAt: new Date() } })
  ),

  delete: dbQuery('menuItems.delete', (id) =>
    prisma.menuItem.update({
      where: { id },
      data: { deletedAt: new Date(), isAvailable: false }
    })
  ),

  reorder: dbQuery('menuItems.reorder', (orderIds) =>
    Promise.all(orderIds.map((id, index) =>
      prisma.menuItem.update({ where: { id }, data: { sortOrder: index } })
    ))
  ),
};

// ====================================================================
// ORDERS (con encriptación de datos sensibles)
// ====================================================================
function generateOrderNumber() {
  const now = new Date();
  return `VOYA-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${Math.floor(1000+Math.random()*9000)}`;
}

function encryptSensitiveFields(data) {
  const result = { ...data };
  if (result.customerName) result.customerName = encrypt(result.customerName);
  if (result.customerPhone) result.customerPhone = encrypt(result.customerPhone);
  if (result.customerEmail) result.customerEmail = encrypt(result.customerEmail);
  return result;
}

function decryptSensitiveFields(order) {
  if (!order) return order;
  return {
    ...order,
    customerName: order.customerName ? decrypt(order.customerName) : null,
    customerPhone: order.customerPhone ? decrypt(order.customerPhone) : null,
    customerEmail: order.customerEmail ? decrypt(order.customerEmail) : null,
  };
}

const orders = {
  create: dbQuery('orders.create', (orderData) => {
    const encrypted = encryptSensitiveFields(orderData);
    return prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerName: encrypted.customerName,
        customerPhone: encrypted.customerPhone,
        customerEmail: encrypted.customerEmail,
        tableNumber: orderData.tableNumber,
        tableId: orderData.tableId,
        orderType: orderData.orderType,
        status: 'pending',
        subtotal: orderData.subtotal,
        total: orderData.total,
        notes: orderData.notes,
        items: {
          create: orderData.items.map(item => ({
            menuItemId: item.id || null,
            itemName: item.name,
            itemPrice: item.price,
            quantity: item.quantity,
            notes: item.notes || null,
            subtotal: item.price * item.quantity
          }))
        }
      },
      include: { items: true }
    });
  }),

  findAll: dbQuery('orders.findAll', (filters = {}) => {
    const where = {};
    if (filters.status) where.status = filters.status;
    if (filters.start_date && filters.end_date) {
      where.createdAt = { gte: new Date(filters.start_date), lte: new Date(filters.end_date + "T23:59:59") };
    } else if (filters.startDate && filters.endDate) {
      where.createdAt = { gte: new Date(filters.startDate), lte: new Date(filters.endDate) };
    }
    if (filters.search) {
      where.OR = [{ orderNumber: { contains: filters.search, mode: 'insensitive' } }];
    }
    return prisma.order.findMany({ where, include: { items: true }, orderBy: { createdAt: 'desc' } })
      .then(orders => orders.map(decryptSensitiveFields));
  }),

  findById: dbQuery('orders.findById', (id) =>
    prisma.order.findUnique({ where: { id }, include: { items: true } })
      .then(decryptSensitiveFields)
  ),

  updateStatus: dbQuery('orders.updateStatus', (id, status) =>
    prisma.order.update({ where: { id }, data: { status, updatedAt: new Date() }, include: { items: true } })
      .then(decryptSensitiveFields)
  ),

  getStats: dbQuery('orders.getStats', (date) => {
    const targetDate = date ? new Date(date + "T00:00:00") : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    return Promise.all([
      prisma.order.groupBy({
        by: ['status'],
        where: { createdAt: { gte: startOfDay, lte: endOfDay } },
        _count: { id: true }
      }),
      prisma.order.aggregate({
        where: { createdAt: { gte: startOfDay, lte: endOfDay } },
        _sum: { total: true }
      }),
      prisma.orderItem.groupBy({
        by: ['itemName'],
        where: { order: { createdAt: { gte: startOfDay, lte: endOfDay } } },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5
      })
    ]).then(([ordersByStatus, revenue, topItems]) => ({
      orders: ordersByStatus.map(o => ({ status: o.status, total: o._count.id })),
      revenue: { total: revenue._sum.total || 0 },
      topItems: topItems.map(i => ({ item_name: i.itemName, total_ordered: i._sum.quantity }))
    }));
  }),

  getRevenueStats: dbQuery('orders.getRevenueStats', (range = 'week') => {
    switch (range) {
      case 'day':
        return prisma.$queryRaw`
          SELECT EXTRACT(HOUR FROM created_at) as hour, SUM(total::numeric) as revenue 
          FROM orders WHERE DATE(created_at) = CURRENT_DATE GROUP BY hour ORDER BY hour
        `;
      case 'week':
        return prisma.$queryRaw`
          SELECT TO_CHAR(created_at, 'Dy') as day, SUM(total::numeric) as revenue 
          FROM orders WHERE created_at >= CURRENT_DATE - 6 GROUP BY day ORDER BY MIN(created_at)
        `;
      case 'month':
        return prisma.$queryRaw`
          SELECT TO_CHAR(created_at, 'Mon') as month, SUM(total::numeric) as revenue 
          FROM orders WHERE created_at >= CURRENT_DATE - 29 GROUP BY month ORDER BY MIN(created_at)
        `;
      default:
        return [];
    }
  }),

  getByStatus: dbQuery('orders.getByStatus', () =>
    prisma.order.groupBy({ by: ['status'], _count: { id: true } })
  ),
};

// ====================================================================
// RESERVATIONS
// ====================================================================
const reservations = {
  create: dbQuery('reservations.create', (data) =>
    prisma.reservation.create({
      data: {
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail,
        partySize: data.partySize,
        reservationDate: data.reservationDate,
        reservationTime: data.reservationTime,
        tableId: data.tableId,
        status: data.status || 'pending',
        notes: data.notes,
      }
    })
  ),

  findAll: dbQuery('reservations.findAll', (filters = {}) => {
    const where = {};
    if (filters.status) where.status = filters.status;
    if (filters.date) {
      const targetDate = new Date(filters.date);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);
      where.reservationDate = { gte: targetDate, lt: nextDay };
    }
    return prisma.reservation.findMany({ where, orderBy: { reservationDate: 'asc' } });
  }),

  findById: dbQuery('reservations.findById', (id) =>
    prisma.reservation.findUnique({ where: { id } })
  ),

  updateStatus: dbQuery('reservations.updateStatus', (id, status) =>
    prisma.reservation.update({ where: { id }, data: { status } })
  ),

  getAvailability: dbQuery('reservations.getAvailability', (date) =>
    prisma.reservation.findMany({
      where: { reservationDate: { gte: new Date(date) }, status: { not: 'cancelled' } },
      select: { reservationTime: true }
    }).then(r => r.map(r => r.reservationTime.slice(0, 5)))
  ),

  getByDate: dbQuery('reservations.getByDate', (date) =>
    prisma.reservation.findMany({
      where: {
        reservationDate: {
          gte: new Date(date),
          lt: new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000)
        }
      }
    })
  ),

  findByDateTime: dbQuery('reservations.findByDateTime', (date, time) => {
    const dateObj = new Date(date);
    const nextDay = new Date(dateObj);
    nextDay.setDate(nextDay.getDate() + 1);
    return prisma.reservation.findMany({
      where: {
        reservationDate: { gte: dateObj, lt: nextDay },
        reservationTime: time,
        status: { not: 'cancelled' }
      }
    });
  }),
};

// ====================================================================
// REVIEWS
// ====================================================================
const reviews = {
  findByMenuItem: dbQuery('reviews.findByMenuItem', (menuItemId) =>
    prisma.review.findMany({
      where: { menuItemId, approved: true },
      orderBy: { createdAt: 'desc' }
    })
  ),

  create: dbQuery('reviews.create', (data) =>
    prisma.$queryRaw`
      INSERT INTO reviews (rating, comment, customer_name, customer_email, approved, menu_item_id, created_at)
      VALUES (${data.rating}, ${data.comment}, ${data.customerName}, ${data.customerEmail}, ${data.approved || false}, ${data.menuItemId}, NOW())
      RETURNING id, rating, comment, customer_name, customer_email, approved, created_at, menu_item_id
    `.then(result => {
      const review = Array.isArray(result) ? result[0] : result;
      return {
        id: Number(review.id),
        rating: Number(review.rating),
        comment: review.comment,
        customerName: review.customer_name,
        customerEmail: review.customer_email,
        menuItemId: review.menu_item_id ? Number(review.menu_item_id) : null,
        approved: review.approved,
        createdAt: review.created_at,
      };
    })
  ),

  findAllApproved: dbQuery('reviews.findAllApproved', () =>
    prisma.review.findMany({
      where: { approved: true },
      include: { menuItem: { select: { name: true } } },
      orderBy: { createdAt: 'desc' }
    })
  ),

  findAllForAdmin: dbQuery('reviews.findAllForAdmin', () =>
    prisma.review.findMany({
      where: {},
      include: { menuItem: { select: { name: true } } },
      orderBy: { createdAt: 'desc' }
    })
  ),

  findAll: dbQuery('reviews.findAll', (approved = false) =>
    prisma.review.findMany({
      where: { approved },
      include: { menuItem: true },
      orderBy: { createdAt: 'desc' }
    })
  ),

  approve: dbQuery('reviews.approve', (id) =>
    prisma.review.update({ where: { id }, data: { approved: true } })
  ),

  delete: dbQuery('reviews.delete', (id) =>
    prisma.review.delete({ where: { id } })
  ),
};

// ====================================================================
// SETTINGS
// ====================================================================
const settings = {
  findAll: dbQuery('settings.findAll', () => prisma.setting.findMany()),

  findByKey: dbQuery('settings.findByKey', (key) =>
    prisma.setting.findUnique({ where: { key } })
  ),

  upsert: dbQuery('settings.upsert', (key, value) =>
    prisma.setting.upsert({
      where: { key },
      update: { value, updatedAt: new Date() },
      create: { key, value }
    })
  ),

  updateMany: dbQuery('settings.updateMany', (settingsData) =>
    Promise.all(
      Object.entries(settingsData).map(([key, value]) =>
        prisma.setting.upsert({
          where: { key },
          update: { value, updatedAt: new Date() },
          create: { key, value }
        })
      )
    )
  ),
};

// ====================================================================
// CONTACT
// ====================================================================
const contact = {
  create: dbQuery('contact.create', (data) =>
    prisma.contactMessage.create({ data })
  ),

  findAll: dbQuery('contact.findAll', (unreadOnly = false) =>
    prisma.contactMessage.findMany({
      where: unreadOnly ? { read: false } : {},
      orderBy: { createdAt: 'desc' }
    })
  ),

  markAsRead: dbQuery('contact.markAsRead', (id) =>
    prisma.contactMessage.update({ where: { id }, data: { read: true } })
  ),
};

// ====================================================================
// ADMIN USERS (Autenticación)
// ====================================================================
const adminUsers = {
  findByEmail: dbQuery('adminUsers.findByEmail', (email) =>
    prisma.adminUser.findUnique({ where: { email } })
  ),

  findById: dbQuery('adminUsers.findById', (id) =>
    prisma.adminUser.findUnique({ where: { id } })
  ),

  create: dbQuery('adminUsers.create', (data) => {
    const bcrypt = require('bcrypt');
    return bcrypt.hash(data.password, 12).then(passwordHash =>
      prisma.adminUser.create({
        data: {
          name: data.name,
          email: data.email,
          passwordHash,
          role: data.role || 'admin'
        }
      })
    );
  }),

  update: dbQuery('adminUsers.update', (id, data) =>
    prisma.adminUser.update({ where: { id }, data })
  ),

  updateRefreshToken: dbQuery('adminUsers.updateRefreshToken', (id, token) => {
    const encryptedToken = token ? encrypt(token) : null;
    return prisma.adminUser.update({ where: { id }, data: { refreshToken: encryptedToken } });
  }),

  getDecryptedRefreshToken: dbQuery('adminUsers.getDecryptedRefreshToken', (id) =>
    prisma.adminUser.findUnique({ where: { id }, select: { refreshToken: true } })
      .then(user => user?.refreshToken ? decrypt(user.refreshToken) : null)
  ),

  recordFailedAttempt: dbQuery('adminUsers.recordFailedAttempt', (email) =>
    prisma.adminUser.findUnique({ where: { email } }).then(user => {
      if (!user) return null;
      const attempts = user.failedAttempts + 1;
      const lockedUntil = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
      return prisma.adminUser.update({
        where: { id: user.id },
        data: { failedAttempts: attempts, lockedUntil }
      });
    })
  ),

  resetFailedAttempts: dbQuery('adminUsers.resetFailedAttempts', (id) =>
    prisma.adminUser.update({
      where: { id },
      data: { failedAttempts: 0, lockedUntil: null }
    })
  ),

  updatePassword: dbQuery('adminUsers.updatePassword', (id, passwordHash) =>
    prisma.adminUser.update({ where: { id }, data: { passwordHash } })
  ),
};

// ====================================================================
// TABLES
// ====================================================================
const tables = {
  create: dbQuery('tables.create', (data) =>
    prisma.table.create({ data })
  ),

  findAll: dbQuery('tables.findAll', () =>
    prisma.table.findMany({ orderBy: { capacity: 'asc' } })
  ),

  findById: dbQuery('tables.findById', (id) =>
    prisma.table.findUnique({ where: { id } })
  ),

  findAvailable: dbQuery('tables.findAvailable', (capacity) =>
    prisma.table.findFirst({
      where: { status: 'free', capacity: { gte: capacity } },
      orderBy: { capacity: 'asc' }
    })
  ),

  updateStatus: dbQuery('tables.updateStatus', (id, status) =>
    prisma.table.update({ where: { id }, data: { status, updatedAt: new Date() } })
  ),

  update: dbQuery('tables.update', (id, data) =>
    prisma.table.update({ where: { id }, data: { ...data, updatedAt: new Date() } })
  ),

  delete: dbQuery('tables.delete', (id) =>
    prisma.table.delete({ where: { id } })
  ),

  findByStatus: dbQuery('tables.findByStatus', (status) =>
    prisma.table.findMany({ where: { status } })
  ),

  countByStatus: dbQuery('tables.countByStatus', () =>
    Promise.all([
      prisma.table.count({ where: { status: 'free' } }),
      prisma.table.count({ where: { status: 'reserved' } }),
      prisma.table.count({ where: { status: 'occupied' } })
    ]).then(([free, reserved, occupied]) => ({ free, reserved, occupied, total: free + reserved + occupied }))
  ),

  seed: dbQuery('tables.seed', (tablesData) =>
    Promise.all(tablesData.map(t =>
      prisma.table.upsert({ where: { name: t.name }, update: {}, create: t })
    ))
  ),
};

// ====================================================================
// CAPACITY CONFIG
// ====================================================================
const capacityConfig = {
  create: dbQuery('capacityConfig.create', (data) =>
    prisma.capacityConfig.create({ data })
  ),

  findAll: dbQuery('capacityConfig.findAll', () =>
    prisma.capacityConfig.findMany({ orderBy: [{ dayOfWeek: 'asc' }, { timeSlot: 'asc' }] })
  ),

  findByDayAndTime: dbQuery('capacityConfig.findByDayAndTime', (dayOfWeek, timeSlot) =>
    prisma.capacityConfig.findUnique({ where: { dayOfWeek_timeSlot: { dayOfWeek, timeSlot } } })
  ),

  update: dbQuery('capacityConfig.update', (id, data) =>
    prisma.capacityConfig.update({ where: { id }, data })
  ),

  delete: dbQuery('capacityConfig.delete', (id) =>
    prisma.capacityConfig.delete({ where: { id } })
  ),

  seed: dbQuery('capacityConfig.seed', (configs) =>
    Promise.all(configs.map(c =>
      prisma.capacityConfig.upsert({
        where: { dayOfWeek_timeSlot: { dayOfWeek: c.dayOfWeek, timeSlot: c.timeSlot } },
        update: { maxCapacity: c.maxCapacity, isActive: c.isActive },
        create: c
      })
    ))
  ),
};

// ====================================================================
// PASSWORD RESET TOKENS
// ====================================================================
const passwordResetTokens = {
  create: dbQuery('passwordResetTokens.create', (data) =>
    prisma.passwordResetToken.create({
      data: { token: data.token, adminUserId: data.adminUserId, expiresAt: data.expiresAt }
    })
  ),

  findByToken: dbQuery('passwordResetTokens.findByToken', (token) =>
    prisma.passwordResetToken.findUnique({ where: { token }, include: { adminUser: true } })
  ),

  markAsUsed: dbQuery('passwordResetTokens.markAsUsed', (id) =>
    prisma.passwordResetToken.update({ where: { id }, data: { used: true } })
  ),

  invalidateAllForUser: dbQuery('passwordResetTokens.invalidateAllForUser', (adminUserId) =>
    prisma.passwordResetToken.updateMany({
      where: { adminUserId, used: false },
      data: { used: true }
    })
  ),

  deleteExpired: dbQuery('passwordResetTokens.deleteExpired', () =>
    prisma.passwordResetToken.deleteMany({ where: { expiresAt: { lt: new Date() }, used: true } })
  ),
};

// ====================================================================
// EXPORT — UN solo objeto con TODAS las operaciones
// ====================================================================
module.exports = {
  categories,
  menuItems,
  orders,
  reservations,
  reviews,
  settings,
  contact,
  adminUsers,
  tables,
  capacityConfig,
  passwordResetTokens,
  // Utilidades exportadas para uso directo si es necesario
  decryptSensitiveFields,
};
