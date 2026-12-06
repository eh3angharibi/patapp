"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaUsers } from "react-icons/fa";
import { MdSpaceDashboard } from "react-icons/md";
import { IoBook } from "react-icons/io5";

const Footer = () => {
  const pathname = usePathname();
  const isActive = (path) =>
    path === "/admin" ? pathname === "/admin" : pathname.startsWith(path);
  return (
    <footer className="dashboard-footer">
      {/* داشبورد */}
      <div className="flex justify-center items-center">
        <Link
          href="/admin"
          className={`footer-item ${
            isActive("/admin") ? "footer-item-active" : ""
          }`}
        >
          <MdSpaceDashboard size={24} />
        </Link>
      </div>

      {/* کتاب‌ها */}
      <div className="flex justify-center items-center">
        <Link
          href="/admin/books"
          className={`footer-item ${
            isActive("/admin/books") ? "footer-item-active" : ""
          }`}
        >
          <IoBook size={24} />
        </Link>
      </div>

      {/* کاربران */}
      <div className="flex justify-center items-center">
        <Link
          href="/admin/users"
          className={`footer-item ${
            isActive("/admin/users") ? "footer-item-active" : ""
          }`}
        >
          <FaUsers size={24} />
        </Link>
      </div>
    </footer>
  );
};

export default Footer;
