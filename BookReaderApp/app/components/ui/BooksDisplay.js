"use client";
import React, { useRef, useState, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const BooksDisplay = () => {
  const router = useRouter();
  const [books, setBooks] = useState([]);
  const containerRef = useRef(null);
  const imgRefs = useRef([]);
  const [lines, setLines] = useState([]);

  React.useEffect(() => {
    const fetchBooks = () => {
      fetch("/api/books")
        .then((res) => res.json())
        .then((data) => setBooks(data.books))
        .catch((err) => console.error(err));
    };

    fetchBooks();

    const handleProgressUpdate = () => {
      fetchBooks();
    };

    window.addEventListener("progressUpdated", handleProgressUpdate);

    return () => {
      window.removeEventListener("progressUpdated", handleProgressUpdate);
    };
  }, []);

  // مقایسه خطوط قبلی و جدید برای جلوگیری از setState اضافی
  const areLinesEqual = (a, b) => {
    if (a.length !== b.length) return false;
    return a.every((l, idx) => {
      const n = b[idx];
      return (
        l.x1 === n.x1 &&
        l.y1 === n.y1 &&
        l.x2 === n.x2 &&
        l.y2 === n.y2 &&
        l.cx === n.cx &&
        l.cy === n.cy
      );
    });
  };

  useLayoutEffect(() => {
    if (!containerRef.current) return;
    let mounted = true;

    const calculateLines = () => {
      if (!mounted || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const newLines = [];

      for (let i = 0; i < books.length - 1; i++) {
        // شرط جدید: اگر اولین کتاب باشه و progress > 0 باشه، یا اگر کتاب قبلی progress > 0 باشه
        const shouldDrawLine =
          (i === 0 && books[i].progress > 0) ||
          (i > 0 && books[i].progress > 0);
        if (!shouldDrawLine) continue;

        const start = imgRefs.current[i]?.getBoundingClientRect();
        const end = imgRefs.current[i + 1]?.getBoundingClientRect();
        if (!start || !end) continue;

        // محاسبه مراکز دو دایره
        const centerX1 = start.left + start.width / 2 - containerRect.left;
        const centerY1 = start.top + start.height / 2 - containerRect.top;
        const centerX2 = end.left + end.width / 2 - containerRect.left;
        const centerY2 = end.top + end.height / 2 - containerRect.top;

        // محاسبه جهت از مرکز دایره اول به مرکز دایره دوم
        const dx = centerX2 - centerX1;
        const dy = centerY2 - centerY1;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // شعاع دایره‌ها
        const radius1 = start.width / 2;
        const radius2 = end.width / 2;

        // نقطه شروع: لبه دایره اول
        const x1 = centerX1 + (dx / distance) * radius1;
        const y1 = centerY1 + (dy / distance) * radius1;

        // نقطه پایان: لبه دایره دوم
        const x2 = centerX2 - (dx / distance) * radius2;
        const y2 = centerY2 - (dy / distance) * radius2;

        const cx = (x1 + x2) / 2;
        const cy = (y1 + y2) / 2 - 70;

        newLines.push({ x1, y1, x2, y2, cx, cy });
      }

      setLines((prev) => (areLinesEqual(prev, newLines) ? prev : newLines));
    };

    calculateLines();
    const rafId = requestAnimationFrame(calculateLines);
    const timeoutId = setTimeout(calculateLines, 120);

    const onResize = () => requestAnimationFrame(calculateLines);
    window.addEventListener("resize", onResize);

    const loadListeners = [];
    imgRefs.current.forEach((img) => {
      if (img && !img.complete) {
        const onLoad = () => calculateLines();
        img.addEventListener("load", onLoad);
        loadListeners.push({ img, onLoad });
      }
    });

    return () => {
      mounted = false;
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      loadListeners.forEach(({ img, onLoad }) =>
        img.removeEventListener("load", onLoad)
      );
    };
  }, [books]);
  return (
    <div className="flex flex-col pt-12 pb-8 relative z-10">
      <div ref={containerRef} className="relative">
        <svg className="absolute top-0 left-0 w-full h-full pointer-events-none -z-10">
          {lines.map((line, index) => (
            <path
              key={index}
              d={`M ${line.x1} ${line.y1} Q ${line.cx} ${line.cy} ${line.x2} ${line.y2}`}
              stroke="darkgray"
              strokeWidth="2"
              fill="transparent"
              strokeDasharray="8 4"
            />
          ))}
        </svg>

        {books.map((book, index) => (
          <div
            key={book._id}
            className={`flex ${
              index % 2 === 0 ? "justify-start" : "justify-end"
            } mt-4 relative z-20`}
          >
            <div className="flex flex-col items-center">
              <h3 className="text-white text-xs font-medium mb-2">
                {book.title?.length > 18
                  ? book.title.slice(0, 18) + "..."
                  : book.title || "بدون عنوان"}
              </h3>
              <img
                ref={(el) => (imgRefs.current[index] = el)}
                src={book.coverImage || "/uploads/book.jpg"}
                alt={book.title}
                className={`w-16 h-16 rounded-full border-1 border-white shadow-lg object-cover mb-2 transition-transform ${
                  book.isAccessible
                    ? "cursor-pointer hover:scale-105"
                    : "opacity-50 cursor-not-allowed"
                }`}
                onClick={() => {
                  if (book.isAccessible) {
                    router.push(`/books/${book._id}`);
                  }
                }}
              />

              {((index === 0 && book.progress > 0) ||
                (index > 0 && books[index - 1].progress > 0) ||
                book.progress === 100 ||
                book.isAccessible) && (
                <div className="w-16">
                  <div className="bg-gray-300 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${book.progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BooksDisplay;
