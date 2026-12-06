import mongoose from "mongoose";
import Section from "@/models/Section";
import Book from "@/models/Book";
import connectToDatabase from "../db";
import { unstable_cache } from "next/cache";

// دریافت بخش با آیدی
export async function fetchSectionById(id, options = { useCache: true }) {
  const cacheKey = `section_${id}`;
  const fetchFn = async () => {
    if (!id || !mongoose.isValidObjectId(id)) {
      console.error("Invalid section id:", id);
      throw new Error("شناسه بخش نامعتبر است");
    }

    await connectToDatabase();
    const section = await Section.findById(id).lean();

    if (!section) {
      throw new Error("بخش یافت نشد");
    }

    return JSON.parse(JSON.stringify(section));
  };

  if (!options.useCache) {
    return await fetchFn();
  }

  const cachedFetchSectionById = unstable_cache(fetchFn, [cacheKey], {
    tags: [`section_${id}`], // تگ برای invalidate
    revalidate: 3600,
  });

  return await cachedFetchSectionById();
}

// دریافت بخش‌های یک کتاب با pagination
export async function fetchSections(bookId, page = 1, limit = 10, options = { useCache: true }) {
  const cacheKey = `sections_${bookId}_${page}_${limit}`;
  const fetchFn = async () => {
    if (!bookId || !mongoose.isValidObjectId(bookId)) {
      console.error("Invalid bookId:", bookId);
      throw new Error("شناسه کتاب نامعتبر است");
    }

    await connectToDatabase();

    const book = await Book.findById(bookId).lean();
    if (!book) {
      console.error("Book not found for bookId:", bookId);
      throw new Error("کتاب یافت نشد");
    }

    const skip = (page - 1) * limit;
    const sections = await Section.find({ bookId })
      .sort({ order: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const totalSections = await Section.countDocuments({ bookId });
    return {
      sections: JSON.parse(JSON.stringify(sections)),
      totalSections,
      totalPages: Math.ceil(totalSections / limit),
      bookTitle: book.title || "بدون عنوان",
    };
  };

  if (!options.useCache) {
    return await fetchFn();
  }

  const cachedFetchSections = unstable_cache(fetchFn, [cacheKey], {
    tags: [`sections_${bookId}`], // تگ برای invalidate
    revalidate: 3600,
  });

  return await cachedFetchSections();
}