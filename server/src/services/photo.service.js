import { Readable } from 'node:stream';
import cloudinary from '../config/cloudinary.js';
import User from '../models/User.js';

function uploadBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: 'hiretrack/profile-photos', resource_type: 'image' }, (error, result) => error ? reject(error) : resolve(result));
    Readable.from(buffer).pipe(stream);
  });
}
export async function setProfilePhoto(userId, file) {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    const error = new Error('Cloudinary is not configured. Add its credentials to server/.env.');
    error.status = 503;
    throw error;
  }
  const uploaded = await uploadBuffer(file.buffer);
  const user = await User.findById(userId);
  if (!user) { await cloudinary.uploader.destroy(uploaded.public_id); const error = new Error('User not found.'); error.status = 404; throw error; }
  const previousId = user.profilePhotoPublicId;
  user.profilePhotoUrl = uploaded.secure_url;
  user.profilePhotoPublicId = uploaded.public_id;
  await user.save();
  if (previousId) await cloudinary.uploader.destroy(previousId).catch(() => {});
  return { profilePhotoUrl: user.profilePhotoUrl };
}
export async function removeProfilePhoto(userId) {
  const user = await User.findById(userId);
  if (!user) { const error = new Error('User not found.'); error.status = 404; throw error; }
  if (user.profilePhotoPublicId) await cloudinary.uploader.destroy(user.profilePhotoPublicId).catch(() => {});
  user.profilePhotoUrl = '';
  user.profilePhotoPublicId = '';
  await user.save();
}
