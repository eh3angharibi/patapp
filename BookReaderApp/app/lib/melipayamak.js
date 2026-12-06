// تنظیمات ملی پیامک - SOAP API
const MELIPAYAMAK_CONFIG = {
  username: process.env.MELIPAYAMAK_USERNAME,
  password: process.env.MELIPAYAMAK_PASSWORD,
  from: process.env.MELIPAYAMAK_FROM, // شماره ارسال‌کننده
  patternId: process.env.MELIPAYAMAK_PATTERN_ID,    // کد الگو
  wsdlUrl: process.env.MELIPAYAMAK_WSDL_URL
}

// Store برای rate limiting
const verificationAttempts = new Map()

const RATE_LIMIT_WINDOW = 60 * 1000 // 1 دقیقه
const MAX_ATTEMPTS = 3 // حداکثر 3 تلاش در 1 دقیقه
const CODE_EXPIRY = 5 * 60 * 1000 // 5 دقیقه

function checkRateLimit(identifier) {
  const now = Date.now()
  const attempts = verificationAttempts.get(identifier) || []
  
  // حذف تلاش‌های قدیمی
  const recentAttempts = attempts.filter(time => now - time < RATE_LIMIT_WINDOW)
  
  if (recentAttempts.length >= MAX_ATTEMPTS) {
    return false
  }
  
  recentAttempts.push(now)
  verificationAttempts.set(identifier, recentAttempts)
  return true
}

// تولید کد تایید 6 رقمی
function generateVerificationCode() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// ارسال پیامک از طریق ملی پیامک با SOAP
export async function sendSMS(mobile, code) {
  try {
    // Dynamic import برای soap
    const soap = await import('soap')
    const client = await soap.createClientAsync(MELIPAYAMAK_CONFIG.wsdlUrl, { encoding: 'UTF-8' })
    
    // استفاده از متد 2SendByBaseNumber طبق مستندات
    const parameters = {
      username: MELIPAYAMAK_CONFIG.username,
      password: MELIPAYAMAK_CONFIG.password,
      text: code, // متغیر کد تایید
      to: mobile, // شماره موبایل
      bodyId: parseInt(MELIPAYAMAK_CONFIG.patternId) // کد متن پیشفرض
    }
    
    const result = await client.SendByBaseNumber2Async(parameters)
    const sendResult = result[0]

    // بررسی نتیجه طبق مستندات
    if (sendResult && sendResult.SendByBaseNumber2Result > 15) {
      return { success: true, message: 'پیامک با موفقیت ارسال شد' }
    } else {
      const errorCode = sendResult ? sendResult.SendByBaseNumber2Result : 'UNKNOWN'
      let errorMessage = `خطا در ارسال پیامک (کد خطا: ${errorCode})`
      
      // ترجمه کدهای خطا طبق مستندات
      switch(errorCode) {
        case '0': errorMessage = 'نام کاربری یا رمز عبور صحیح نمی باشد'; break;
        case '1': errorMessage = 'دسترسی برای استفاده از این وبسرویس غیرفعال است'; break;
        case '2': errorMessage = 'اعتبار کافی نمی باشد'; break;
        case '3': errorMessage = 'خط ارسالی در سیستم تعریف نشده است'; break;
        case '4': errorMessage = 'کد متن ارسالی صحیح نمی باشد یا تایید نشده است'; break;
        case '5': errorMessage = 'متن ارسالی با متغیرهای مشخص شده همخوانی ندارد'; break;
        case '6': errorMessage = 'خطای داخلی رخ داده است'; break;
        case '7': errorMessage = 'متن حاوی کلمه فیلتر شده می باشد'; break;
        case '10': errorMessage = 'ممنوعیت ارسال لینک در متغیرها'; break;
        case '11': errorMessage = 'ارسال نشده'; break;
        case '12': errorMessage = 'مدارک کاربر کامل نمی باشد'; break;
        default: errorMessage = `خطا در ارسال پیامک (کد خطا: ${errorCode})`;
      }
      
      return { success: false, message: errorMessage, raw: sendResult }
    }
  } catch (error) {
    return { success: false, message: `خطا در اتصال به سرویس پیامک: ${error.message}` }
  }
}

// Legacy function for backward compatibility
export async function sendSms(phone, code) {
  const result = await sendSMS(phone, code)
  if (result.success) {
    return { RetStatus: 1, message: result.message }
  } else {
    throw new Error(result.message)
  }
}
