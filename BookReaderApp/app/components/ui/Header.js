"use client";

import React from "react";
import { FaPowerOff, FaHome } from "react-icons/fa";
import Link from "next/link";
import { signOut } from "next-auth/react";

const Header = () => {
  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return (
    <header className="dashboard-header">
      {/* عنوان داشبورد */}
      <h1 className="dashboard-title">پنل مدیریت</h1>

      {/* منو سمت راست */}
      <div className="dashboard-menu">
        <button
          onClick={handleLogout}
          className="dashboard-logout"
          title="خروج"
        >
          <FaPowerOff size={14} />
        </button>
        <Link href="/" className="dashboard-menu-item">
          <FaHome size={18} />
        </Link>
      </div>


    </header>
  );
};

export default Header;
