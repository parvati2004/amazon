import QRCode from "qrcode";

export const generateUPIQR = async ({ upiId, name, amount, orderId }) => {
  const upiUrl = `upi://pay?pa=${upiId}&pn=${name}&am=${amount}&cu=INR&tn=ORDER_${orderId}`;
  return await QRCode.toDataURL(upiUrl);
};
