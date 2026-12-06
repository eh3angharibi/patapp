"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { FaArrowLeft, FaEdit, FaFileAlt, FaImage, FaPodcast, FaPlay, FaPause } from "react-icons/fa";
import Link from "next/link";

export default function SectionShow({ section, bookId, bookTitle }) {
  const router = useRouter();
  const [isPlaying, setIsPlaying] = React.useState(false);

  // تشخیص نوع محتوا
  const getContentType = () => {
    const hasContent = section.content && section.content.trim().length > 0;
    const hasImage = section.image && section.image.url && section.image.url.trim().length > 0;
    const hasPodcast = section.podcast && section.podcast.url && section.podcast.url.trim().length > 0;
    
    if (hasContent) return { type: 'text', icon: FaFileAlt, label: 'متن' };
    if (hasImage) return { type: 'image', icon: FaImage, label: 'تصویر' };
    if (hasPodcast) return { type: 'podcast', icon: FaPodcast, label: 'پادکست' };
    return { type: 'none', icon: FaFileAlt, label: 'بدون محتوا' };
  };

  const contentType = getContentType();
  const IconComponent = contentType.icon;

  // مدیریت پادکست
  const handlePlayPause = () => {
    const audio = document.getElementById('section-audio');
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().catch(err => {
        console.error('خطا در پخش صدا:', err);
      });
      setIsPlaying(true);
    }
  };

  // فرمت زمان
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // نمایش محتوا
  const renderContent = () => {
    const hasContent = section.content && section.content.trim().length > 0;
    const hasImage = section.image && section.image.url && section.image.url.trim().length > 0;
    const hasPodcast = section.podcast && section.podcast.url && section.podcast.url.trim().length > 0;

    return (
      <div className="space-y-6">
        {/* محتوای متنی */}
        {hasContent && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <FaFileAlt className="w-5 h-5 text-blue-600" />
              محتوای متنی
            </h3>
            <div className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {section.content}
            </div>
          </div>
        )}

        {/* تصویر */}
        {hasImage && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <FaImage className="w-5 h-5 text-green-600" />
              تصویر
            </h3>
            <div className="text-center">
              <img
                src={section.image.url}
                alt={section.image.alt || section.title}
                className="max-w-full h-auto rounded-lg mx-auto shadow-lg"
                style={{ maxHeight: '500px' }}
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextElementSibling.style.display = 'block';
                }}
              />
              <div style={{ display: 'none' }} className="text-red-400 text-sm mt-2">
                خطا در بارگذاری تصویر
              </div>
              {section.image.caption && (
                <p className="text-gray-600 text-sm mt-3 italic">
                  {section.image.caption}
                </p>
              )}
              {section.image.alt && (
                <p className="text-gray-500 text-xs mt-1">
                  Alt Text: {section.image.alt}
                </p>
              )}
            </div>
          </div>
        )}

        {/* پادکست */}
        {hasPodcast && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <FaPodcast className="w-5 h-5 text-purple-600" />
              پادکست
            </h3>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePlayPause}
                    className="bg-purple-600 hover:bg-purple-700 text-white rounded-full p-3 transition-colors"
                  >
                    {isPlaying ? <FaPause /> : <FaPlay />}
                  </button>
                  <div>
                    <h4 className="text-gray-900 font-medium">
                      {section.podcast.title || section.title}
                    </h4>
                    {section.podcast.duration > 0 && (
                      <p className="text-gray-500 text-sm">
                        مدت زمان: {formatTime(section.podcast.duration)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              
              {section.podcast.description && (
                <p className="text-gray-600 text-sm mb-3">
                  {section.podcast.description}
                </p>
              )}

              <audio
                id="section-audio"
                src={section.podcast.url}
                onEnded={() => setIsPlaying(false)}
                preload="metadata"
                controls
                className="w-full"
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 w-full max-w-4xl">
      {/* هدر */}
      <div className="mb-6">
        {/* دکمه بازگشت */}
        <div className="mb-4 flex justify-end">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition"
            title="بازگشت"
          >
            بازگشت
            <FaArrowLeft className="w-4 h-4" />
          </button>
        </div>
        
        {/* عنوان و دکمه ویرایش */}
        <div className="flex items-center justify-between">
          <div className="text-right">
            <h1 className="text-2xl font-bold text-gray-800">{section.title}</h1>
            <p className="text-gray-600">
              کتاب: <span className="font-medium">{bookTitle}</span>
            </p>
          </div>
          <Link
            href={`/admin/books/${bookId}/sections/edit/${section._id}`}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            <FaEdit className="w-4 h-4" />
            ویرایش
          </Link>
        </div>
      </div>

      {/* اطلاعات کلی */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <IconComponent className="w-5 h-5 text-blue-600" />
            <span className="font-medium text-blue-800">نوع محتوا</span>
          </div>
          <p className="text-blue-700">{contentType.label}</p>
        </div>
        
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-medium text-green-800">ترتیب</span>
          </div>
          <p className="text-green-700">{section.order}</p>
        </div>
        
        <div className="bg-purple-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-medium text-purple-800">تاریخ ایجاد</span>
          </div>
          <p className="text-purple-700">
            {new Date(section.createdAt).toLocaleDateString('fa-IR')}
          </p>
        </div>
      </div>

      {/* محتوا */}
      <div className="border-t pt-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">محتوا</h2>
        {renderContent()}
      </div>

      {/* آمار لایک */}
      {section.likes && section.likes.length > 0 && (
        <div className="border-t pt-6 mt-6">
          <div className="bg-yellow-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-yellow-800 mb-2">
              آمار لایک
            </h3>
            <p className="text-yellow-700">
              تعداد لایک: <span className="font-medium">{section.likes.length}</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
