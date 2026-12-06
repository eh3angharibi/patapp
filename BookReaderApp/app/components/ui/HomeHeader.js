"use client";
import React, { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FaUser } from "react-icons/fa";

const HomeHeader = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // بستن dropdown وقتی خارج از آن کلیک شد
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  const handleFavorites = () => {
    router.push("/favorites");
  };

  const handleAdminPanel = () => {
    router.push("/admin");
  };

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-20 bg-slate-800 rounded-t-2xl px-6 py-2 flex items-center justify-between">
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center focus:outline-none"
          >
            <div className="w-9 h-9 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white cursor-pointer hover:border-blue-300 transition-colors">
              <FaUser className="text-white text-lg" />
            </div>
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute w-38 left-0 top-11 bg-white rounded-lg shadow-lg py-2  z-50">
              <button
                onClick={handleFavorites}
                className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center justify-center"
              >
                علاقه‌مندی‌های من
              </button>

              {session?.user?.isAdmin && (
                <button
                  onClick={handleAdminPanel}
                  className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center justify-center"
                >
                  ورود به پنل ادمین
                </button>
              )}

              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center justify-center"
              >
                خروج
              </button>
            </div>
          )}
        </div>
        {/* لوگو */}
        <div className="top-4 right-4 z-30">
          <img
            src="/logo.png"
            alt="Logo"
            width={60}
            height={50}
            className="rounded-2xl"
          />
        </div>
      </div>
    </>
  );
};

export default HomeHeader;
