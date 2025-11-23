// server.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const { PayOS } = require('@payos/node');

dotenv.config();

const app = express();

const payOS = new PayOS({
  clientId: process.env.PAYOS_CLIENT_ID || 'a64d4f49-0f1b-4172-ac0f-f892817ad798',
  apiKey: process.env.PAYOS_API_KEY || '066ea44d-776d-4c99-a789-fd43f7f2fe97',
  checksumKey: process.env.PAYOS_CHECKSUM_KEY || '4f54d5a6839db0f20b32121e580d24e04176e35770fa6fcef763d854ca1c91c6',
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use('/', express.static('public'));

// Helper: pick random
function randomOf(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Helper: normalize text - remove accents, remove spaces, remove non-alphanum, limit length
function normalizeText(text, limit = 25) {
  if (!text || typeof text !== 'string') return '';
  // Normalize accents
  const noAccent = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, ''); // remove combining marks
  // Remove all non-alphanumeric characters and spaces, keep 0-9a-zA-Z
  const cleaned = noAccent.replace(/[^a-zA-Z0-9]/g, '');
  return cleaned.substring(0, limit);
}

// Raw arrays (human readable) - will be normalized later
const RAW_PRODUCT_NAMES = [
  'Mì tôm Hảo Hảo ly',
  'Cà phê sữa đá',
  'Bánh mì que',
  'Trà sữa trân châu',
  'Nước suối Sparkling',
  'Pizza mini',
  'Snack vị phô mai',
  'Bánh ngọt nhân kem',
  'Gà rán miếng',
  'Trứng cút chiên',
];

const RAW_DESCRIPTIONS = [
  'Thanh toán đơn hàng',
  'Cảm ơn khách hàng',
  'Thanh toán online',
  'Tiền vận chuyển',
  'Thanh toán dịch vụ',
  'Đặt trước sản phẩm',
  'Nạp tiền ví',
  'Hoá đơn mua hàng',
];

// Route: create payment link
app.post('/create-payment-link', async (req, res) => {
  const YOUR_DOMAIN = process.env.DOMAIN || `http://localhost:${process.env.PORT || 3030}`;
  const amountRaw = req.body.amount;

  // Ensure amount is integer and > 0
  const amount = Number(amountRaw);
  if (!amount || Number.isNaN(amount) || amount <= 0) {
    return res.status(400).send('Số tiền không hợp lệ. Vui lòng nhập số > 0.');
  }

  // Build random productName & description (normalized)
  const productName = normalizeText(randomOf(RAW_PRODUCT_NAMES), 25) || 'Sanpham';
  const description = normalizeText(randomOf(RAW_DESCRIPTIONS), 25) || 'Noidung';

  const orderCode = Number(String(Date.now()).slice(-6));

  const body = {
    orderCode,
    amount, // assuming PayOS accepts VND integer amount
    description,
    items: [
      {
        name: productName,
        quantity: 1,
        price: amount,
      },
    ],
    returnUrl: `${YOUR_DOMAIN}/success.html`,
    cancelUrl: `${YOUR_DOMAIN}/cancel.html`,
  };

  try {
    const paymentLinkResponse = await payOS.paymentRequests.create(body);

    if (paymentLinkResponse && paymentLinkResponse.checkoutUrl) {
      return res.redirect(paymentLinkResponse.checkoutUrl);
    } else {
      console.error('Unexpected PayOS response:', paymentLinkResponse);
      return res.status(500).send('Không tạo được link thanh toán (không nhận được checkoutUrl).');
    }
  } catch (error) {
    console.error('PayOS error:', error);
    // try to pull message if available
    const message = (error && (error.message || (error.response && error.response.body))) || 'Lỗi khi tạo link thanh toán';
    return res.status(500).send(`Lỗi khi tạo link thanh toán: ${message}`);
  }
});

const PORT = process.env.PORT || 3030;
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
