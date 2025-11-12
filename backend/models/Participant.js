import mongoose from "mongoose";

const ParticipantSchema = new mongoose.Schema({
  quizCode: { type: String, required: true, index: true },
  username: { type: String, required: true },
  joinedAt: { type: Date, default: Date.now }
});

export default mongoose.model("Participant", ParticipantSchema);
