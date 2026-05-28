/**
 * ============================================================
 * DTOs (Data Transfer Objects) - Entrada y Salida de datos
 * Controlan qué datos entran y salen de la aplicación
 * ============================================================
 */

// ============ AUTH DTOs ============
class LoginDTO {
  constructor(data) {
    this.email = data.email;
    this.password = data.password;
  }

  static validate(data) {
    const errors = [];
    if (!data.email || !data.email.includes('@')) errors.push('Email inválido');
    if (!data.password || data.password.length < 1) errors.push('Password requerido');
    return errors;
  }
}

class AuthResponseDTO {
  constructor(user, token) {
    this.token = token;
    this.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };
  }
}

// ============ MENU DTOs ============
class CreateMenuItemDTO {
  constructor(data) {
    this.categoryId = data.category_id ? parseInt(data.category_id) : null;
    this.name = data.name;
    this.description = data.description || null;
    this.price = parseFloat(data.price);
    this.imageUrl = data.imageUrl || null;
    this.isFeatured = data.isFeatured === 'true' || data.isFeatured === true;
    this.isAvailable = data.isAvailable !== 'false' && data.isAvailable !== false;
    this.isVegetarian = data.isVegetarian === 'true' || data.isVegetarian === true;
    this.isVegan = data.isVegan === 'true' || data.isVegan === true;
    this.isGlutenFree = data.isGlutenFree === 'true' || data.isGlutenFree === true;
    this.isSpicy = data.isSpicy === 'true' || data.isSpicy === true;
    this.calories = data.calories ? parseInt(data.calories) : null;
    this.prepTimeMinutes = data.prepTimeMinutes ? parseInt(data.prepTimeMinutes) : 15;
  }
}

class MenuItemResponseDTO {
  static fromEntity(item) {
    return {
      id: item.id,
      name: item.name,
      description: item.description,
      price: parseFloat(item.price),
      imageUrl: item.imageUrl,
      image_url: item.imageUrl,
      isFeatured: item.isFeatured,
      is_featured: item.isFeatured,
      isAvailable: item.isAvailable,
      is_available: item.isAvailable,
      isVegetarian: item.isVegetarian,
      is_vegetarian: item.isVegetarian,
      isVegan: item.isVegan,
      is_vegan: item.isVegan,
      isGlutenFree: item.isGlutenFree,
      is_gluten_free: item.isGlutenFree,
      isSpicy: item.isSpicy,
      is_spicy: item.isSpicy,
      calories: item.calories,
      prepTimeMinutes: item.prepTimeMinutes,
      prep_time_minutes: item.prepTimeMinutes,
      avgRating: parseFloat(item.avgRating || 0),
      avg_rating: parseFloat(item.avgRating || 0),
      reviewCount: item.reviewCount,
      review_count: item.reviewCount,
      categoryId: item.categoryId,
      category_id: item.categoryId,
      categoryName: item.category?.name,
      category_name: item.category?.name,
      categorySlug: item.category?.slug,
      category_slug: item.category?.slug,
      categoryIcon: item.category?.icon,
      category_icon: item.category?.icon,
    };
  }
}

class MenuItemQueryDTO {
  constructor(query) {
    this.category = query.category;
    this.search = query.search;
    this.featured = query.featured === 'true';
    this.vegetarian = query.vegetarian === 'true';
    this.vegan = query.vegan === 'true';
    this.glutenFree = query.glutenFree === 'true';
    this.minPrice = query.min_price ? parseFloat(query.min_price) : null;
    this.maxPrice = query.max_price ? parseFloat(query.max_price) : null;
    this.sort = query.sort || 'popularity';
    this.page = parseInt(query.page) || 1;
    this.limit = parseInt(query.limit) || 20;
  }
}

// ============ ORDER DTOs ============
class CreateOrderDTO {
  constructor(data) {
    this.customerName = data.customer_name;
    this.customerPhone = data.customer_phone;
    this.customerEmail = data.customer_email || null;
    this.orderType = data.order_type || 'domicilio';
    this.notes = data.notes || null;
    this.items = (data.items || []).map(item => ({
      id: item.id || null,
      name: item.name,
      price: parseFloat(item.price) || 0,
      quantity: parseInt(item.quantity) || 1,
    }));
  }
}

class OrderResponseDTO {
  static fromEntity(order) {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      order_number: order.orderNumber,
      customerName: order.customerName,
      customer_name: order.customerName,
      customerPhone: order.customerPhone,
      customer_phone: order.customerPhone,
      customerEmail: order.customerEmail,
      customer_email: order.customerEmail,
      tableNumber: order.tableNumber,
      table_number: order.tableNumber,
      tableId: order.tableId,
      table_id: order.tableId,
      orderType: order.orderType,
      order_type: order.orderType,
      status: order.status,
      subtotal: parseFloat(order.subtotal || 0),
      total: parseFloat(order.total || 0),
      notes: order.notes,
      items: order.items?.map(item => ({
        id: item.id,
        itemName: item.itemName,
        item_name: item.itemName,
        itemPrice: parseFloat(item.itemPrice),
        item_price: parseFloat(item.itemPrice),
        quantity: item.quantity,
        notes: item.notes,
        subtotal: parseFloat(item.subtotal),
      })) || [],
      createdAt: order.createdAt,
      created_at: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}

// ============ RESERVATION DTOs ============
class CreateReservationDTO {
  constructor(data) {
    this.customerName = data.customer_name;
    this.customerPhone = data.customer_phone;
    this.customerEmail = data.customer_email || null;
    this.partySize = parseInt(data.party_size);
    this.reservationDate = new Date(data.reservation_date);
    this.reservationTime = data.reservation_time;
    this.tableId = data.table_id ? parseInt(data.table_id) : null;
    this.notes = data.notes || null;
  }

  static validate(data) {
    const errors = [];
    if (!data.customer_name || data.customer_name.length < 2) errors.push('Nombre requerido (mínimo 2 caracteres)');
    if (!data.customer_phone) errors.push('Teléfono requerido');
    if (!data.party_size || data.party_size < 1) errors.push('Número de personas requerido');
    if (!data.reservation_date) errors.push('Fecha requerida');
    if (!data.reservation_time) errors.push('Hora requerida');
    return errors;
  }
}

class ReservationResponseDTO {
  static fromEntity(reservation) {
    return {
      id: reservation.id,
      customerName: reservation.customerName,
      customer_name: reservation.customerName,
      customerPhone: reservation.customerPhone,
      customer_phone: reservation.customerPhone,
      customerEmail: reservation.customerEmail,
      customer_email: reservation.customerEmail,
      partySize: reservation.partySize,
      party_size: reservation.partySize,
      reservationDate: reservation.reservationDate,
      reservation_date: reservation.reservationDate,
      reservationTime: reservation.reservationTime,
      reservation_time: reservation.reservationTime,
      tableId: reservation.tableId,
      table_id: reservation.tableId,
      status: reservation.status,
      notes: reservation.notes,
      createdAt: reservation.createdAt,
    };
  }
}

// ============ REVIEW DTOs ============
class CreateReviewDTO {
  constructor(data) {
    console.log("🎯 CreateReviewDTO received:", JSON.stringify(data));
    
    // dish_id es OPCIONAL para reseñas generales del lugar
    // Solo convertir si existe y tiene un valor válido
    const dishId = data.dish_id || data.menu_item_id;
    
    console.log("🎯 dishId value:", dishId, "type:", typeof dishId);
    
    // Si dishId es undefined, null, empty string o 0, usar null
    if (!dishId || dishId === 0 || dishId === "0") {
      this.menuItemId = null;
    } else {
      const parsed = parseInt(dishId, 10);
      this.menuItemId = isNaN(parsed) ? null : parsed;
    }
    
    this.rating = parseInt(data.rating, 10) || 5;
    this.comment = (data.comment?.trim && data.comment.trim()) || "";
    this.customerName = (data.customer_name?.trim && data.customer_name.trim()) || "Anónimo";
    this.customerEmail = (data.customer_email?.trim && data.customer_email.trim()) || null;
    
    console.log("🎯 DTO created with menuItemId:", this.menuItemId);
  }

  static validate(data) {
    console.log("🎯 Validating data:", JSON.stringify(data));
    const errors = [];
    
    // Nombre es obligatorio
    if (!data.customer_name || data.customer_name.trim().length < 1) {
      errors.push('El nombre es requerido');
    }
    // Rating es obligatorio y debe estar entre 1 y 5
    const rating = parseInt(data.rating, 10);
    if (!rating || rating < 1 || rating > 5) errors.push('Rating debe ser entre 1 y 5');
    // Comentario es obligatorio
    if (!data.comment || data.comment.trim().length < 1) errors.push('Comentario requerido');
    // Email opcional pero si se ingresa debe ser válido
    if (data.customer_email && data.customer_email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.customer_email.trim())) {
        errors.push('Email inválido');
      }
    }
    console.log("🎯 Validation errors:", errors);
    return errors;
  }
}

class ReviewResponseDTO {
  static fromEntity(review) {
    return {
      id: review.id,
      menuItemId: review.menuItemId,
      menu_item_id: review.menuItemId,
      customerName: review.customerName,
      customer_name: review.customerName,
      customerEmail: review.customerEmail,
      customer_email: review.customerEmail,
      rating: review.rating,
      comment: review.comment,
      approved: review.approved,
      createdAt: review.createdAt,
      created_at: review.createdAt,
    };
  }
}

// ============ CONTACT DTOs ============
class ContactDTO {
  constructor(data) {
    this.name = data.name;
    this.email = data.email;
    this.message = data.message;
  }

  static validate(data) {
    const errors = [];
    if (!data.name || data.name.length < 2) errors.push('Nombre requerido (mínimo 2 caracteres)');
    if (!data.email || !data.email.includes('@')) errors.push('Email válido requerido');
    if (!data.message || data.message.length < 10) errors.push('Mensaje muy corto (mínimo 10 caracteres)');
    return errors;
  }
}

// ============ SETTINGS DTOs ============
class SettingsResponseDTO {
  static fromEntity(settings) {
    const result = {};
    settings.forEach(s => {
      const key = s.key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      result[key] = s.value;
    });
    return result;
  }
}

module.exports = {
  LoginDTO,
  AuthResponseDTO,
  CreateMenuItemDTO,
  MenuItemResponseDTO,
  MenuItemQueryDTO,
  CreateOrderDTO,
  OrderResponseDTO,
  CreateReservationDTO,
  ReservationResponseDTO,
  CreateReviewDTO,
  ReviewResponseDTO,
  ContactDTO,
  SettingsResponseDTO,
};