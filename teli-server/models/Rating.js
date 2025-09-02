import mongoose from "mongoose";

const RatingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    showId: { type: String, required: true },          // TMDB tv id
    showTitle: { type: String, required: true },
    sentiment: { type: String, enum: ["amazing", "decent", "bad"], required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Rating", RatingSchema);
