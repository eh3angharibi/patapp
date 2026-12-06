import Header from "../components/ui/Header";
import Footer from "../components/ui/Footer";

export const metadata = {
  title: "مدیریت پنل ادمین",
  description: "مدیریت پنل ادمین",
};

export default function AdminPanelLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen bg-dashboard" dir="rtl">
      {/* Header */}
      <Header />

      {/* محتوای داشبورد */}
      <main className="flex-1 pt-8 px-6 pb-24 sm:px-8 md:px-10 lg:px-12 xl:px-20">{children}</main>

      {/* Footer */}
      <Footer />
    </div>
  );
}