"use client";
import React from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import HomeHeader from "./components/ui/HomeHeader";
import BooksDisplay from "./components/ui/BooksDisplay";
import HomeSpinner from "./components/ui/HomeSpinner";

const Home = () => {
  const { data: session, status } = useSession();
  const router = useRouter();

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="layout ">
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
    <div className="layout w-full max-w-md mx-auto px-4 ">
      <div className="layout-overlay" />
      <HomeHeader />
      <div className="layout-content relative z-10">
        <BooksDisplay />
      </div>
    </div>
  );
};

export default Home;
