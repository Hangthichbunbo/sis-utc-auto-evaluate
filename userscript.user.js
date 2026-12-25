⚙️ Tùy chỉnh tỷ lệ điểm
Trong file auto-survey.js, tìm hàm pickLevel() để chỉnh tỷ lệ theo ý muốn:
function pickLevel() {
  const r = Math.random();
  if (r < 0.8) return '5'; // 80% mức 5
  return r < 0.9 ? '4' : '3'; // 10% mức 4, 10% mức 3
}
