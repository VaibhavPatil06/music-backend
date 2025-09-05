import mongoose from 'mongoose';

const { Schema } = mongoose;

const PlaylistSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  tracks: { type: [{ type: Schema.Types.ObjectId, ref: 'Song' }], default: [] },
}, { timestamps: true });

const Playlist = mongoose.models.Playlist || mongoose.model('Playlist', PlaylistSchema);
export default Playlist;
