import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  emailLookup: { type: String, required: true, unique: true },
  emailCipher: { type: String, required: true },
  usernameCipher: { type: String, required: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
