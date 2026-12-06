"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FaArrowLeft, FaFileAlt, FaImage, FaPodcast } from "react-icons/fa";
import HomeSpinner from "@/app/components/ui/HomeSpinner";

const BookPage = () => {
  const params = useParams();
  const router = useRouter();
  const { bookId } = params;

  const [book, setBook] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  // گرفتن اطلاعات کتاب و sections از API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const bookResponse = await fetch(`/api/books/${bookId}`);
        const bookData = await bookResponse.json();
        setBook(bookData);
        const sectionsResponse = await fetch(`/api/books/${bookId}/sections`);
        const sectionsData = await sectionsResponse.json();
        setSections(sectionsData);
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };

    if (bookId) {
      fetchData();
    }
  }, [bookId]);

  if (loading) {
    return (
      <div className="layout">
        <div className="layout-overlay "></div>
        <div className="relative z-10 text-center mt-30">
          <HomeSpinner />

        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="layout">
        <div className="layout-overlay "></div>
        <div className="relative z-10 text-white text-center mt-30">
          هیچ بخشی برای این کتاب یافت نشد
        </div>
      </div>
    );
  }

  // محاسبه progress بر اساس sections
  const readCount = sections.filter((s) => s.isRead).length;
  const progress =
    sections.length > 0 ? Math.round((readCount / sections.length) * 100) : 0;

  // تشخیص نوع محتوا برای هر بخش
  const getContentType = (section) => {
    const hasContent = section.content && section.content.trim().length > 0;
    const hasImage = section.image && section.image.url && section.image.url.trim().length > 0;
    const hasPodcast = section.podcast && section.podcast.url && section.podcast.url.trim().length > 0;
    
    if (hasContent) return { icon: FaFileAlt, label: 'متن' };
    if (hasImage) return { icon: FaImage, label: 'تصویر' };
    if (hasPodcast) return { icon: FaPodcast, label: 'پادکست' };
    return { icon: FaFileAlt, label: 'بدون محتوا' };
  };

  return (
    <div className="layout">
      <div className="layout-overlay "></div>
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
    onClick={() => router.push("/")}
    className="p-2 rounded-full hover:bg-white/20 transition"
    aria-label="Back"
  >
    <FaArrowLeft className="w-6 h-4 text-white" />
  </button>
</div>
      <div className="layout-content flex flex-col justify-center items-center pt-20 w-full max-w-md mx-auto px-4">
        <div className="flex items-center gap-4 p-2 rounded-lg mb-6">
          <div className="w-40">
            <div className="bg-gray-300 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
          <div className="flex flex-col">
            <h1 className="text-white text-sm font-bold">{book.title}</h1>
          </div>
        </div>

        <div className="flex flex-col gap-2 w-60 sm:w-80 md:w-96 mx-auto">
          {sections.map((section) => {
            const contentType = getContentType(section);
            const IconComponent = contentType.icon;
            
            return (
              <button
                key={section._id}
                className={`w-full px-4 py-3 rounded transition flex items-center gap-3 ${
                  section.isRead
                    ? "bg-gray-500"
                    : "btn-base hover:bg-blue-700"
                }`}
                onClick={() =>
                  router.push(`/books/${bookId}/sections/${section._id}`)
                }
              >
                <IconComponent className="w-4 h-4 text-white flex-shrink-0" />
                <span className="text-right flex-1">{section.title}</span>
                <span className="text-xs text-white/70 bg-white/20 px-2 py-1 rounded">
                  {contentType.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BookPage;
