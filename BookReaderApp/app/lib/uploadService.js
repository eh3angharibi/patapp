/**
 * سرویس اپلود عمومی برای کل پروژه
 * پشتیبانی از تصاویر و فایل‌های صوتی
 */

// تنظیمات اپلود
const UPLOAD_CONFIG = {
  // حداکثر اندازه فایل (MB)
  MAX_FILE_SIZE: {
    image: 10, // 10MB برای تصاویر
    audio: 50, // 50MB برای فایل‌های صوتی
  },
  
  // فرمت‌های مجاز
  ALLOWED_TYPES: {
    image: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
    audio: ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/mp4', 'audio/aac'],
  },
  
  // مسیر ذخیره‌سازی
  UPLOAD_PATH: '/uploads',
};

/**
 * اعتبارسنجی فایل
 * @param {File} file - فایل برای اعتبارسنجی
 * @param {string} type - نوع فایل ('image' یا 'audio')
 * @returns {Object} نتیجه اعتبارسنجی
 */
export const validateFile = (file, type) => {
  if (!file) {
    return { valid: false, message: 'فایل انتخاب نشده است' };
  }

  // بررسی نوع فایل
  if (!UPLOAD_CONFIG.ALLOWED_TYPES[type].includes(file.type)) {
    const allowedTypes = UPLOAD_CONFIG.ALLOWED_TYPES[type].join(', ');
    return { 
      valid: false, 
      message: `فرمت فایل مجاز نیست. فرمت‌های مجاز: ${allowedTypes}` 
    };
  }

  // بررسی اندازه فایل
  const maxSizeMB = UPLOAD_CONFIG.MAX_FILE_SIZE[type];
  const fileSizeMB = file.size / (1024 * 1024);
  
  if (fileSizeMB > maxSizeMB) {
    return { 
      valid: false, 
      message: `اندازه فایل نباید بیشتر از ${maxSizeMB}MB باشد` 
    };
  }

  return { valid: true, message: 'فایل معتبر است' };
};

/**
 * اپلود فایل به سرور
 * @param {File} file - فایل برای اپلود
 * @param {string} type - نوع فایل ('image' یا 'audio')
 * @param {Function} onProgress - تابع برای نمایش پیشرفت اپلود
 * @returns {Promise<Object>} نتیجه اپلود
 */
export const uploadFile = async (file, type, onProgress = null) => {
  try {
    // اعتبارسنجی فایل
    const validation = validateFile(file, type);
    if (!validation.valid) {
      throw new Error(validation.message);
    }

    // ایجاد FormData
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    // استفاده از XMLHttpRequest برای پشتیبانی از progress
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      // تنظیم progress listener
      if (onProgress) {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round((event.loaded * 100) / event.total);
            onProgress(percentComplete);
          }
        });
      }

      // تنظیم response handler
      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const result = JSON.parse(xhr.responseText);
            resolve({
              success: true,
              url: result.url,
              filename: result.filename,
              size: result.size,
              type: result.type,
            });
          } catch (jsonError) {
            reject(new Error('پاسخ نامعتبر از سرور دریافت شد'));
          }
        } else {
          let errorMessage = 'خطا در اپلود فایل';
          try {
            const errorData = JSON.parse(xhr.responseText);
            errorMessage = errorData.message || errorMessage;
          } catch (jsonError) {
            errorMessage = xhr.responseText || errorMessage;
          }
          reject(new Error(errorMessage));
        }
      });

      // تنظیم error handler
      xhr.addEventListener('error', () => {
        reject(new Error('خطا در ارتباط با سرور'));
      });

      // ارسال درخواست
      xhr.open('POST', '/api/upload');
      xhr.send(formData);
    });

  } catch (error) {
    console.error('خطا در اپلود فایل:', error);
    return {
      success: false,
      error: error.message || 'خطا در اپلود فایل',
    };
  }
};

/**
 * حذف فایل از سرور
 * @param {string} filename - نام فایل برای حذف
 * @returns {Promise<Object>} نتیجه حذف
 */
export const deleteFile = async (filename) => {
  try {
    const response = await fetch('/api/upload', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ filename }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'خطا در حذف فایل');
    }

    return { success: true };

  } catch (error) {
    console.error('خطا در حذف فایل:', error);
    return {
      success: false,
      error: error.message || 'خطا در حذف فایل',
    };
  }
};

/**
 * فرمت اندازه فایل
 * @param {number} bytes - اندازه فایل به بایت
 * @returns {string} اندازه فرمت شده
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * دریافت پسوند فایل
 * @param {string} filename - نام فایل
 * @returns {string} پسوند فایل
 */
export const getFileExtension = (filename) => {
  return filename.split('.').pop().toLowerCase();
};

/**
 * تولید نام فایل منحصر به فرد
 * @param {string} originalName - نام اصلی فایل
 * @returns {string} نام فایل منحصر به فرد
 */
export const generateUniqueFilename = (originalName) => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  const extension = getFileExtension(originalName);
  return `${timestamp}_${random}.${extension}`;
};
