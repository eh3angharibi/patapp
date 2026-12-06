export default function Loading() {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center z-50">
      <div className="text-center">
        {/* لوگو */}
        <div className="mb-8">
          <img
            src="/logo.png"
            alt="Logo"
            width={80}
            height={60}
            className="rounded-2xl mx-auto animate-pulse"
          />
        </div>
        
        {/* انیمیشن لودینگ */}
        <div className="relative">
          {/* دایره خارجی */}
          <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
          
          {/* دایره داخلی */}
          <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-12 h-12 border-4 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" style={{animationDirection: 'reverse', animationDuration: '0.8s'}}></div>
        </div>
        
        {/* متن لودینگ */}
        <div className="text-white text-lg font-medium animate-pulse">
          در حال بارگذاری...
        </div>
        
        {/* نقاط متحرک */}
        <div className="flex justify-center mt-4 space-x-1">
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
        </div>
      </div>
    </div>
  );
}
