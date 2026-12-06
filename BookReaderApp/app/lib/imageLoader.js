// Image loader برای غیرفعال کردن کش تصاویر
export default function imageLoader({ src, width, quality }) {
  // اضافه کردن timestamp برای جلوگیری از کش
  const timestamp = Date.now()
  const separator = src.includes('?') ? '&' : '?'
  return `${src}${separator}t=${timestamp}&w=${width}&q=${quality || 75}`
}
