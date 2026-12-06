import sanitizeHtml from "sanitize-html";

// تبدیل ارقام فارسی به انگلیسی (در صورت نیاز)
function digitsFaToEn(str = "") {
  return str.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
}

// اعتبارسنجی نام
export function validateName(name) {
  if (!name || typeof name !== "string") {
    return { valid: false, message: "نام الزامی است" };
  }
  const trimmedName = sanitizeInput(name).trim();
  if (trimmedName.length < 3) {
    return { valid: false, message: "نام باید حداقل 3 کاراکتر باشد" };
  }
  if (trimmedName.length > 50) {
    return { valid: false, message: "نام نمی‌تواند بیش از 50 کاراکتر باشد" };
  }
  //  فقط حروف فارسی، انگلیسی و فاصله
  const nameRegex = /^[\u0621-\u0628\u062A-\u063A\u0641-\u0652\u067E\u0686\u0698\u06A9-\u06CC\u06D2a-zA-Z\s]+$/;
  // بررسی عدم وجود ارقام (فارسی یا انگلیسی)
  const hasDigits = /[0-9\u06F0-\u06F9]/.test(trimmedName);
  if (hasDigits) {
    return { valid: false, message: "نام نمی‌تواند شامل اعداد باشد" };
  }
  if (!nameRegex.test(trimmedName)) {
    return { valid: false, message: "نام فقط می‌تواند شامل حروف و فاصله باشد" };
  }
  return { valid: true, name: trimmedName };
}

// بقیه توابع بدون تغییر باقی می‌مانند
export function validatePhone(phone) {
  if (!phone || typeof phone !== "string") {
    return { valid: false, message: "شماره تلفن الزامی است" };
  }
  const cleanPhone = phone.replace(/[\s\-\(\)]/g, "");
  const phoneRegex = /^09\d{9}$/;
  if (!phoneRegex.test(cleanPhone)) {
    return { valid: false, message: "شماره تلفن معتبر نیست" };
  }
  return { valid: true, phone: cleanPhone };
}

export function validateOTP(code) {
  if (!code || typeof code !== "string") {
    return { valid: false, message: "کد تایید الزامی است" };
  }
  const otpRegex = /^\d{6}$/;
  if (!otpRegex.test(code)) {
    return { valid: false, message: "کد تایید باید 6 رقم باشد" };
  }
  return { valid: true, code };
}

export function validatePassword(password) {
  if (!password || typeof password !== "string") {
    return { valid: false, message: "رمز عبور الزامی است" };
  }
  if (password.length < 8) {
    return { valid: false, message: "رمز عبور باید حداقل ۸ کاراکتر باشد" };
  }
  if (password.length > 128) {
    return { valid: false, message: "رمز عبور بیش از حد طولانی است" };
  }
  return { valid: true, password };
}

export function validateTitle(title) {
  if (!title || typeof title !== "string") {
    return { valid: false, message: "عنوان الزامی است" };
  }
  const trimmedTitle = sanitizeInput(title).trim();
  if (trimmedTitle.length < 2) {
    return { valid: false, message: "عنوان باید حداقل 2 کاراکتر باشد" };
  }
  if (trimmedTitle.length > 30) {
    return { valid: false, message: "عنوان نمی‌تواند بیش از 30 کاراکتر باشد" };
  }
  const titleRegex = /^[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFFa-zA-Z0-9\s\-_/()]+$/;
  if (!titleRegex.test(trimmedTitle)) {
    return {
      valid: false,
      message: "عنوان فقط می‌تواند شامل حروف، اعداد و کاراکترهای مجاز باشد",
    };
  }
  return { valid: true, title: trimmedTitle };
}

export function validateContent(content) {
  if (!content || typeof content !== "string") {
    return { valid: false, message: "محتوا الزامی است" };
  }
  const trimmedContent = sanitizeInput(content, 50000).trim();
  if (trimmedContent.length < 10) {
    return { valid: false, message: "محتوا باید حداقل 10 کاراکتر باشد" };
  }
  if (trimmedContent.length > 50000) {
    return { valid: false, message: "محتوا نمی‌تواند بیش از 50000 کاراکتر باشد" };
  }
  return { valid: true, content: trimmedContent };
}

export function sanitizeInput(input, maxLength = 1000) {
  if (typeof input !== "string") return "";
  return sanitizeHtml(input, {
    allowedTags: [], // بدون تگ HTML
    allowedAttributes: {},
  }).substring(0, maxLength);
}
