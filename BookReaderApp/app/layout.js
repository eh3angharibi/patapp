import SessionProviderWrapper from "./components/auth/SessionProviderWrapper";
import "./styles/globals.css";

export const metadata = {
  title: "روشن راه مدیران",
  description: "پلتفرم مطالعه و یادگیری آنلاین",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa">
      <body>
        <div className="min-h-screen overflow-hidden">
          <SessionProviderWrapper>{children}</SessionProviderWrapper>
        </div>
      </body>
    </html>
  );
}
