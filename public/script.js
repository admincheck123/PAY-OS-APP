// script.js
// NOTE: This client-side script creates a preview that mirrors the server normalization rules
// Client-side normalization (for preview only)
function normalizeTextClient(text, limit = 25) {
  if (!text || typeof text !== 'string') return '';
  // remove accents by using unicode normalization + remove diacritics
  const noAccent = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  // remove non-alphanumeric characters
  const cleaned = noAccent.replace(/[^a-zA-Z0-9]/g, '');
  return cleaned.substring(0, limit);
}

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

function randomOf(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function numberWithSeparator(n){
  try{ return n.toLocaleString('vi-VN') + ' VNĐ'; } catch(e) { return n + ' VNĐ'; }
}

document.addEventListener('DOMContentLoaded', () => {
  const amountInput = document.getElementById('amount');
  const previewName = document.getElementById('preview-name');
  const previewDesc = document.getElementById('preview-desc');
  const previewAmount = document.getElementById('preview-amount');
  const randomBtn = document.getElementById('random-amount');
  const previewBtn = document.getElementById('preview-btn');

  function updatePreview() {
    const amt = Number(amountInput.value) || 0;
    const rawName = randomOf(RAW_PRODUCT_NAMES);
    const rawDesc = randomOf(RAW_DESCRIPTIONS);

    const normalizedName = normalizeTextClient(rawName) || 'Sanpham';
    const normalizedDesc = normalizeTextClient(rawDesc) || 'Noidung';

    previewName.textContent = normalizedName;
    previewDesc.textContent = normalizedDesc;
    previewAmount.textContent = numberWithSeparator(amt);
  }

  // initial preview (use deterministic selection for initial display)
  previewName.textContent = normalizeTextClient(RAW_PRODUCT_NAMES[0]);
  previewDesc.textContent = normalizeTextClient(RAW_DESCRIPTIONS[0]);
  previewAmount.textContent = numberWithSeparator(Number(amountInput.value) || 0);

  randomBtn.addEventListener('click', () => {
    // random reasonable amount between 100 and 1,000,000
    const rand = Math.floor(Math.random() * 1000000) + 100;
    const rounded = Math.round(rand / 100) * 100;
    amountInput.value = rounded;
    updatePreview();
  });

  previewBtn.addEventListener('click', updatePreview);

  amountInput.addEventListener('input', () => {
    previewAmount.textContent = numberWithSeparator(Number(amountInput.value) || 0);
  });

  const form = document.getElementById('payment-form');
  form.addEventListener('submit', (e) => {
    const amt = Number(amountInput.value);
    if (!amt || amt <= 0) {
      e.preventDefault();
      alert('Vui lòng nhập số tiền hợp lệ lớn hơn 0.');
    }
    // else let form submit to server which will create normalized productName/description
  });
});
