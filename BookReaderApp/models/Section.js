import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    order: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, "عنوان باید حداقل ۲ کاراکتر باشد"],
    },
    // محتوای متنی (اختیاری)
    content: {
      type: String,
      trim: true,
      default: "",
    },
    // تصویر (اختیاری)
    image: {
      url: {
        type: String,
        trim: true,
        default: "",
      },
      filename: {
        type: String,
        trim: true,
        default: "",
      },
      alt: {
        type: String,
        trim: true,
        default: "",
      },
      caption: {
        type: String,
        trim: true,
        default: "",
      },
    },
    // پادکست (اختیاری)
    podcast: {
      url: {
        type: String,
        trim: true,
        default: "",
      },
      filename: {
        type: String,
        trim: true,
        default: "",
      },
      duration: {
        type: Number, // مدت زمان به ثانیه
        default: 0,
      },
      title: {
        type: String,
        trim: true,
        default: "",
      },
      description: {
        type: String,
        trim: true,
        default: "",
      },
    },
    likes: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
  },
  { timestamps: true }
);

// اعتبارسنجی سفارشی: حداقل یکی از محتواها باید وجود داشته باشد
sectionSchema.pre('validate', function(next) {
  const hasContent = this.content && this.content.trim().length > 0;
  const hasImage = this.image && this.image.url && this.image.url.trim().length > 0;
  const hasPodcast = this.podcast && this.podcast.url && this.podcast.url.trim().length > 0;
  
  if (!hasContent && !hasImage && !hasPodcast) {
    return next(new Error('حداقل یکی از موارد زیر باید پر شود: متن، تصویر یا پادکست'));
  }
  
  next();
});

export default mongoose.models.Section ||
  mongoose.model("Section", sectionSchema);
