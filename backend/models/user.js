import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: String,
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("User", UserSchema);
