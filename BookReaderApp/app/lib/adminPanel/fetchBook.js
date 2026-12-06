import mongoose from "mongoose";
import Book from "@/models/Book";
import connectToDatabase from "../db";
import { unstable_cache } from "next/cache";

// دریافت کتاب با آیدی
export async function fetchBookById(id, options = { useCache: true }) {
  const cacheKey = `book_${id}`;
  const fetchFn = async () => {
    if (!id || !mongoose.isValidObjectId(id)) {
      console.error("Invalid book id:", id);
      throw new Error("شناسه کتاب نامعتبر است");
    }

    await connectToDatabase();
    const book = await Book.findById(id).lean();

    if (!book) {
      console.error("Book not found for id:", id);
      throw new Error("کتاب یافت نشد");
    }

    return JSON.parse(JSON.stringify(book));
  };

  if (!options.useCache) {
    return await fetchFn();
  }

  const cachedFetchBookById = unstable_cache(fetchFn, [cacheKey], {
    revalidate: 3600,
  });

  return await cachedFetchBookById();
}

// دریافت لیست کتاب‌ها با pagination
export async function fetchBooks(page = 1, limit = 10, options = { useCache: true }) {
  const cacheKey = `books_${page}_${limit}`;
  const fetchFn = async () => {
    await connectToDatabase();
    const skip = (page - 1) * limit;
    const books = await Book.find({})
      .sort({ order: 1 })
      .skip(skip)
      .limit(limit)
      .lean();
    const totalBooks = await Book.countDocuments();
    return {
      books: JSON.parse(JSON.stringify(books)),
      totalBooks,
      totalPages: Math.ceil(totalBooks / limit),
    };
  };

  if (!options.useCache) {
    return await fetchFn();
  }

  const cachedFetchBooks = unstable_cache(fetchFn, [cacheKey], {
    revalidate: 3600,
  });

  return await cachedFetchBooks();
}