import mongoose, { Document, Schema } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUserPreferences {
  minPrice: number;
  maxPrice: number;
  minBeds: number;
  propertyTypes: string[];
}

export interface IUser extends Document {
  email: string;
  password: string;
  role: "user" | "admin";
  likedListings: string[];
  dislikedListings: string[];
  preferences: IUserPreferences;
  createdAt: Date;
  lastActive: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserPreferencesSchema = new Schema<IUserPreferences>(
  {
    minPrice: { type: Number, default: 0 },
    maxPrice: { type: Number, default: 10000000 },
    minBeds: { type: Number, default: 0 },
    propertyTypes: [{ type: String }],
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    likedListings: [{ type: String }],
    dislikedListings: [{ type: String }],
    preferences: { type: UserPreferencesSchema, default: () => ({}) },
    lastActive: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err as Error);
  }
});

UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

UserSchema.index({ role: 1 });
UserSchema.index({ lastActive: -1 });

export default mongoose.models.User ||
  mongoose.model<IUser>("User", UserSchema);
