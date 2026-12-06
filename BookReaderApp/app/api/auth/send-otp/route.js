import { NextResponse } from 'next/server'
import connectToDatabase from '@/app/lib/db'
import { sendSMS } from '@/app/lib/melipayamak'
import Otp from '@/models/Otp'
import User from '@/models/User'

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

// ذخیره کد تایید در دیتابیس
async function storeVerificationCode(phone, code, kind = 1) {
  const expiresAt = new Date(Date.now() + CODE_EXPIRY)
  
  // حذف کدهای قبلی برای این شماره و نوع
  await Otp.deleteMany({ phone, kind })
  
  // ایجاد کد جدید
  const otp = new Otp({
    phone,
    code,
    kind,
    expiresAt
  })
  
  await otp.save()
  return otp
}

export async function POST(request) {
  try {
    await connectToDatabase()

    const body = await request.json()
    const { mobile, phone } = body
    const mobileNumber = mobile || phone

    // Validation
    if (!mobileNumber || !mobileNumber.trim()) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'شماره موبایل الزامی است' 
        },
        { status: 400 }
      )
    }

    // نرمال‌سازی شماره موبایل
    let normalizedMobile = mobileNumber.trim()
      .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
      .replace(/^0+/, '')
    
    if (!normalizedMobile.startsWith('9')) {
      normalizedMobile = '9' + normalizedMobile
    }
    
    const mobileRegex = /^9[0-9]{9}$/
    
    if (!mobileRegex.test(normalizedMobile)) {
      return NextResponse.json(
        { 
          success: false, 
          message: `شماره موبایل معتبر نیست. فرمت صحیح: 09123456789` 
        },
        { status: 400 }
      )
    }

    // Rate limiting
    if (!checkRateLimit(normalizedMobile)) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'تعداد درخواست‌ها بیش از حد مجاز است. لطفاً 1 دقیقه دیگر تلاش کنید.' 
        },
        { status: 429 }
      )
    }

    // بررسی آخرین کد ارسال شده - حداقل 2 دقیقه باید گذشته باشد
    const lastOtp = await Otp.findOne({ 
      phone: normalizedMobile,
      kind: 1 
    }).sort({ createdAt: -1 })

    if (lastOtp) {
      const timeSinceLastOtp = Date.now() - new Date(lastOtp.createdAt).getTime()
      const twoMinutes = 2 * 60 * 1000 // 2 دقیقه به میلی‌ثانیه
      
      if (timeSinceLastOtp < twoMinutes) {
        const remainingTime = Math.ceil((twoMinutes - timeSinceLastOtp) / 1000)
        return NextResponse.json(
          { 
            success: false, 
            message: `لطفاً ${remainingTime} ثانیه دیگر تلاش کنید.` 
          },
          { status: 429 }
        )
      }
    }

    // بررسی وجود کاربر تایید شده
    const existingUser = await User.findOne({ 
      mobile: normalizedMobile,
      deletedAt: null 
    })

    if (existingUser && existingUser.mobileVerifiedAt) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'این شماره موبایل قبلاً تایید شده است' 
        },
        { status: 400 }
      )
    }

    // تولید کد تایید
    const verificationCode = generateVerificationCode()

    // ذخیره کد در دیتابیس
    await storeVerificationCode(normalizedMobile, verificationCode, existingUser ? 2 : 1)

    // ارسال پیامک
    const smsResult = await sendSMS(normalizedMobile, verificationCode)

    if (smsResult.success) {
      return NextResponse.json({
        success: true,
        message: 'کد تایید ارسال شد',
        mobile: normalizedMobile,
        isRegistered: Boolean(existingUser)
      })
    } else {
      return NextResponse.json(
        { 
          success: false, 
          message: smsResult.message,
          raw: smsResult.raw // اضافه کردن خطای خام برای دیباگ
        },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('SMS API Error:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: 'خطا در ارسال کد تایید' 
      },
      { status: 500 }
    )
  }
}