import crypto from 'crypto';

// Generate a random QR code token
export const generateQRToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Check if QR code is expired
export const isQRExpired = (expiryTime) => {
  if (!expiryTime) return true;
  return new Date() > new Date(expiryTime);
};
