import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const UserSchema = new Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export type IUser = InferSchemaType<typeof UserSchema>;

// Reuse the compiled model during hot reloads to avoid OverwriteModelError.
const User: Model<IUser> =
  (mongoose.models.User as Model<IUser>) || mongoose.model<IUser>("User", UserSchema);

export default User;
