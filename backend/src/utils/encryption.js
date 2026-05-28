/**
 * ============================================================
 * UTILIDADES DE ENCRIPTACIÓN
 * AES-256-GCM para datos sensibles
 * ============================================================
 */

const crypto = require("crypto");

// 🔒 La clave DEBE estar configurada en .env — si no, falla con error claro
if (!process.env.ENCRYPTION_KEY) {
  throw new Error('❌ ENCRYPTION_KEY no configurada en .env. Ejecutá: node -e "console.log(require(\"crypto\").randomBytes(32).toString(\"hex\"))"');
}
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

/**
 * Deriva una clave de 32 bytes desde la clave maestra
 */
function deriveKey() {
  return crypto.createHash("sha256").update(ENCRYPTION_KEY).digest();
}

/**
 * Encripta un string usando AES-256-GCM
 * @param {string} text - Texto a encriptar
 * @returns {string} - Texto encriptado en formato hex:iv:authTag
 */
function encrypt(text) {
  if (!text) return null;
  
  const key = deriveKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  
  const authTag = cipher.getAuthTag();
  
  // Formato: iv:authTag:encryptedData
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
}

/**
 * Desencripta un string encriptado
 * @param {string} encryptedText - Texto encriptado
 * @returns {string} - Texto desencriptado (o el texto original si no está encriptado)
 */
function decrypt(encryptedText) {
  if (!encryptedText) return null;
  
  try {
    // Verificar si parece estar encriptado (contiene dos puntos)
    // Los datos legacy no encriptados no tendrán este formato
    const hasEncryptionFormat = encryptedText.includes(":") && encryptedText.split(":").length === 3;
    
    if (!hasEncryptionFormat) {
      // No está encriptado - devolver tal cual (datos legacy)
      return encryptedText;
    }
    
    const parts = encryptedText.split(":");
    if (parts.length !== 3) {
      throw new Error("Formato de texto encriptado inválido");
    }
    
    const iv = Buffer.from(parts[0], "hex");
    const authTag = Buffer.from(parts[1], "hex");
    const encrypted = parts[2];
    
    const key = deriveKey();
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");
    
    return decrypted;
  } catch (error) {
    // Si falla la desencriptación, devolver el texto original (legacy data)
    console.warn("Dato no encriptado o formato inválido, devolviendo texto original");
    return encryptedText;
  }
}

/**
 * Encripta un objeto (lo convierte a JSON primero)
 * @param {object} obj - Objeto a encriptar
 * @returns {string} - Objeto encriptado
 */
function encryptObject(obj) {
  if (!obj) return null;
  return encrypt(JSON.stringify(obj));
}

/**
 * Desencripta y parsea un objeto
 * @param {string} encryptedText - Texto encriptado
 * @returns {object} - Objeto parseado
 */
function decryptObject(encryptedText) {
  const decrypted = decrypt(encryptedText);
  if (!decrypted) return null;
  
  try {
    return JSON.parse(decrypted);
  } catch {
    return null;
  }
}

/**
 * Hashea una contraseña con salt
 * @param {string} password - Contraseña
 * @returns {string} - Hash de la contraseña
 */
function hashPassword(password) {
  const salt = crypto.randomBytes(32).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

/**
 * Verifica una contraseña contra un hash
 * @param {string} password - Contraseña a verificar
 * @param {string} storedHash - Hash almacenado
 * @returns {boolean}
 */
function verifyPassword(password, storedHash) {
  const [salt, hash] = storedHash.split(":");
  const newHash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return hash === newHash;
}

/**
 * Genera un token seguro aleatorio
 * @param {number} length - Longitud del token
 * @returns {string}
 */
function generateSecureToken(length = 32) {
  return crypto.randomBytes(length).toString("hex");
}

module.exports = {
  encrypt,
  decrypt,
  encryptObject,
  decryptObject,
  hashPassword,
  verifyPassword,
  generateSecureToken,
};