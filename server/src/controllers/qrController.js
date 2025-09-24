import QRCode from 'qrcode';

export const generateQR = async (req, res) => {
  try {
    const { data } = req.body;
    const qr = await QRCode.toDataURL(data);
    res.json({ qr });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi tạo QR', error: err.message });
  }
};
