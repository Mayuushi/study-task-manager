import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

// Avoid model recompile error in serverless hot reloads:
export default mongoose.models.User || mongoose.model("User", UserSchema);
