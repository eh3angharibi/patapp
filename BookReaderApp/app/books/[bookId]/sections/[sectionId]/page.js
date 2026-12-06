"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FaArrowLeft, FaHeart, FaPlay, FaPause } from "react-icons/fa";
import { useSession } from "next-auth/react";
import { AiOutlineHeart } from "react-icons/ai";
import HomeSpinner from "@/app/components/ui/HomeSpinner";

// تابع تبدیل اعداد انگلیسی به فارسی
const convertNumbersToPersian = (text) => {
  if (!text) return text;
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return text.toString().replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
};

const SectionPage = () => {
  const { bookId, sectionId } = useParams();
  const router = useRouter();
  const { data: session } = useSession();

  const [book, setBook] = useState(null);
  const [section, setSection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [liking, setLiking] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // اطلاعات کتاب
        const bookRes = await fetch(`/api/books/${bookId}`);
        if (!bookRes.ok) throw new Error("کتاب یافت نشد");
        const bookData = await bookRes.json();
        setBook(bookData);

        // اطلاعات بخش
        const sectionRes = await fetch(
          `/api/books/${bookId}/sections/${sectionId}`
        );
        if (!sectionRes.ok) throw new Error("بخش یافت نشد");
        const sectionData = await sectionRes.json();
        setSection(sectionData);

        // اطلاعات لایک
        const likeRes = await fetch(`/api/sections/${sectionId}/like`);
        if (likeRes.ok) {
          const likeData = await likeRes.json();
          setIsLiked(likeData.isLiked);
          setLikes(likeData.likes);
        } else {
          // اگر خطای 401 است، کاربر لاگین نیست
          if (likeRes.status === 401) {
            setIsLiked(false);
            setLikes(0);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [bookId, sectionId]);

  // دکمه «مطالعه شد»
  const handleMarkAsRead = async () => {
    if (!section || section.isRead) return;
    try {
      setUpdating(true);
      const res = await fetch(`/api/books/${bookId}/sections/${sectionId}`, {
        method: "PATCH",
      });
      if (!res.ok) throw new Error("خطا در بروزرسانی بخش");

      // بروزرسانی وضعیت بخش در state
      setSection((prev) => ({ ...prev, isRead: true }));

      // بروزرسانی progress کتاب
      const bookRes = await fetch(`/api/books/${bookId}`);
      const bookData = await bookRes.json();
      setBook(bookData);
      
      // ارسال رویداد برای بروزرسانی سایر کامپوننت‌ها
      window.dispatchEvent(new CustomEvent("progressUpdated"));
      
      setTimeout(() => {
        router.push(`/books/${bookId}`);
      }, 1000);
    } catch (err) {
      console.error(err);
      alert("خطا در ثبت مطالعه بخش. لطفاً دوباره تلاش کنید.");
    } finally {
      setUpdating(false);
    }
  };

 const handleLike = async () => {
  if (liking) return;

  try {
    setLiking(true);
    const res = await fetch(`/api/sections/${sectionId}/like`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    let data;
    try {
      data = await res.json();
    } catch {
      data = {}; // اگر JSON نبود، یک ابجکت خالی بذار
    }

    if (!res.ok) {
      if (res.status === 401) {
        alert("لطفاً ابتدا وارد شوید");
        return;
      }
      throw new Error(data?.message || "خطا در لایک/آنلایک");
    }

    setIsLiked(data.isLiked);
    setLikes(data.likes);
  } catch (err) {
    console.error("Like error:", err);
  } finally {
    setLiking(false);
  }
};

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
      setAudioError(true);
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

// کامپوننت نمایش محتوا
const renderContent = () => {
  const hasContent = section.content && section.content.trim().length > 0;
  const hasImage = section.image && section.image.url && section.image.url.trim().length > 0;
  const hasPodcast = section.podcast && section.podcast.url && section.podcast.url.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* محتوای متنی */}
      {hasContent && (
        <div className="text-white text-lg leading-relaxed text-justify" style={{ textAlignLast: 'right' }}>
          {convertNumbersToPersian(section.content)}
        </div>
      )}

      {/* تصویر */}
      {hasImage && (
        <div className="text-center">
          <img
            src={section.image.url}
            alt={section.image.alt || section.title}
            className="max-w-full h-auto rounded-lg mx-auto shadow-lg"
            style={{ maxHeight: '400px' }}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextElementSibling.style.display = 'block';
            }}
          />
          <div style={{ display: 'none' }} className="text-red-400 text-sm mt-2">
            خطا در بارگذاری تصویر
          </div>
          {section.image.caption && (
            <p className="text-gray-300 text-sm mt-2 italic">
              {section.image.caption}
            </p>
          )}
        </div>
      )}

      {/* پادکست */}
      {hasPodcast && (
        <div className="bg-black/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <button
                onClick={handlePlayPause}
                className="bg-green-600 hover:bg-green-700 text-white rounded-full p-3 transition-colors"
                disabled={audioError}
              >
                {isPlaying ? <FaPause /> : <FaPlay />}
              </button>
              <div className="text-right">
                <h3 className="text-white font-medium">
                  {section.podcast.title || section.title}
                </h3>
                {section.podcast.duration > 0 && (
                  <p className="text-gray-300 text-sm">
                    {formatTime(section.podcast.duration)}
                  </p>
                )}
              </div>
            </div>
          </div>
          
          {section.podcast.description && (
            <p className="text-gray-300 text-sm mb-3 text-right">
              {section.podcast.description}
            </p>
          )}

          <audio
            id="section-audio"
            src={section.podcast.url}
            onEnded={() => setIsPlaying(false)}
            onError={() => setAudioError(true)}
            onLoadStart={() => setAudioError(false)}
            preload="metadata"
            controls
            className="w-full mt-3"
          />

          {audioError && (
            <p className="text-red-400 text-sm text-right">
              خطا در بارگذاری فایل صوتی
            </p>
          )}
        </div>
      )}
    </div>
  );
};

  if (loading) {
    return (
      <div className="layout">
        <div className="layout-overlay "></div>
        <div className="relative z-10 text-white text-center mt-30">
          <HomeSpinner />
        </div>
      </div>
    );
  }
  if (!section || !book) {
    return (
      <div className="layout ">
        <div className="layout-overlay"></div>
        <div className="relative z-10 text-white  text-center mt-30 ">
          بخش یا کتاب یافت نشد{" "}
        </div>
      </div>
    );
  }

  return (
    <div className="layout">
      <div className="layout-overlay"></div>
      <div className="absolute top-4 right-4 z-30">
        {/* لوگو */}
        <Link href={"/"}>
          <img
            src="/logo.png"
            alt="Logo"
            width={65}
            height={50}
            className="rounded-2xl cursor-pointer"
          />
        </Link>
      </div>

      <div className="absolute top-4 left-1 z-30">
        {/* دکمه برگشت */}
        <button
          onClick={() => router.push(`/books/${bookId}`)}
          className="p-2 rounded-full hover:bg-white/20 transition"
          aria-label="Back"
        >
          <FaArrowLeft className="w-6 h-4 text-white" />
        </button>
      </div>

      {/* محتوا */}
      <div className="layout-content pt-16 w-full max-w-md mx-auto px-4">
        <div className="text-end mb-4">
          <p className="text-gray-300 text-sm"> {book.title}</p>
        </div>
        {/* محتوای بخش */}
        <div className="bg-emerald-950/70 backdrop-blur-sm rounded-lg p-6 max-w-4xl mx-auto my-auto mb-8 relative h-[32rem] sm:h-[36rem] md:h-[40rem] lg:h-[44rem] xl:h-[48rem]" dir="ltr">
          <div className="h-[calc(100%-3rem)] overflow-y-auto pb-8">
            {renderContent()}
          </div>

          {/* دکمه قلب */}
          <div className="absolute bottom-2 left-5 flex items-center gap-2">
            <button
              key={`like-${isLiked}-${likes}`}
              onClick={handleLike}
              className={`relative w-5 h-5 flex items-center justify-center ${
                liking
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:scale-110 transition-transform"
              }`}
              aria-label={isLiked ? "آنلایک" : "لایک"}
            >
              {isLiked ? (
                <FaHeart className="w-4 h-4 text-red-500" />
              ) : (
                <AiOutlineHeart className="w-6 h-6 text-white" />
              )}
            </button>
          </div>
        </div>
        <div className="flex gap-4">
          <button
            onClick={handleMarkAsRead}
            disabled={section.isRead || book.progress === 100 || updating}
            className={`w-full px-2 py-1 mb-4 rounded-lg transition ${
              section.isRead || book.progress === 100
                ? "bg-gray-500 cursor-not-allowed text-white"
                : "btn-base hover:bg-green-700 text-white"
            }`}
          >
            {section.isRead || book.progress === 100
              ? "مطالعه شده"
              : updating
              ? "در حال بروزرسانی..."
              : "مطالعه شد"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SectionPage;
