import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "نام اجباری است"],
      minlength: [2, "نام باید حداقل ۲ کاراکتر باشد"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "شماره موبایل اجباری است"],
      unique: true,
      match: [/^09\d{9}$/, "شماره موبایل معتبر نیست"],
    },
    passwordHash: {
      type: String,
      select: false,
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: false,
    },
    loginToken: {
      type: String,
      sparse: true,
    },
    loginTokenExpiresAt: {
      type: Date,
    },
    likedSections: [
      {
        bookId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Book",
        },
        sections: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Section",
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
