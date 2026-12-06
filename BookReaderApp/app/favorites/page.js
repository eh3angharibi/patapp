"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";
import HomeHeader from "../components/ui/HomeHeader";
import HomeSpinner from "../components/ui/HomeSpinner";

const FavoritesPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchFavorites();
    }
  }, [session]);

  const fetchFavorites = async () => {
    try {
      const response = await fetch("/api/favorites");
      const data = await response.json();
      
      if (data.success) {
        setFavorites(data.favorites);
      }
    } catch (error) {
      console.error("Error fetching favorites:", error);
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="layout">
        <div className="layout-overlay" />
        <div className="flex items-center justify-center min-h-screen">
          <HomeSpinner />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  return (
    <div className="layout w-full max-w-md mx-auto px-4">
      <div className="layout-overlay" />
      <HomeHeader />
      <div className="layout-content relative z-10 pt-16">
        <div className="px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => router.push("/")}
              className="p-2 rounded-full hover:bg-white/20 transition"
              aria-label="Back"
            >
              <FaArrowLeft className="w-6 h-4 text-white" />
            </button>
            <h1 className="text-white text-xl font-bold text-right">
              علاقه‌مندی‌های من
            </h1>
          </div>
          
          {favorites.length === 0 ? (
            <div className="text-right py-8">
              <p className="text-gray-300 text-lg mb-4">
                هنوز هیچ بخشی را لایک نکرده‌اید
              </p>
              <Link 
                href="/" 
                className="inline-block px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                بازگشت به صفحه اصلی
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {favorites.map((section) => (
                <div 
                  key={section._id}
                  className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20"
                >
                  <div className="flex items-start space-x-reverse-4">
                    <div className="flex-1 min-w-0 text-right">
                      <h3 className="text-white font-semibold text-lg mb-1">
                        {section.title}
                      </h3>
                      <p className="text-gray-300 text-sm mb-3">
                        از کتاب: {section.bookId?.title || "بدون عنوان"}
                      </p>
                      <Link
                        href={`/books/${section.bookId?._id}/sections/${section._id}`}
                        className="inline-block px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        مطالعه
                      </Link>
                    </div>
                    <img
                      src={section.bookId?.coverImage || "/uploads/book.jpg"}
                      alt={section.bookId?.title}
                      className="w-16 h-16 rounded-lg object-cover flex-shrink-0 ml-4"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FavoritesPage;
