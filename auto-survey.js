(async function () {
  window.__STOP_SURVEY__ = false;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function waitFor(fn, timeout = 8000, interval = 200) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const res = fn();
      if (res) return res;
      await sleep(interval);
    }
    return null;
  }

  function fullClick(el) {
    if (!el) return false;
    el.scrollIntoView({ behavior: 'instant', block: 'center' });
    const opts = { bubbles: true, cancelable: true, view: window };
    el.dispatchEvent(new MouseEvent('pointerdown', opts));
    el.dispatchEvent(new MouseEvent('mousedown', opts));
    el.dispatchEvent(new MouseEvent('pointerup', opts));
    el.dispatchEvent(new MouseEvent('mouseup', opts));
    el.click();
    return true;
  }

  function radioClick(el) {
    if (!el) return false;
    el.scrollIntoView({ behavior: 'instant', block: 'center' });
    el.click();
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  // 80% mức 5, 20% mức 3 hoặc 4
  function pickLevel() {
    const r = Math.random();
    if (r < 0.8) return '5';
    return r < 0.9 ? '4' : '3';
  }

  async function fillCurrentForm() {
    const radios = Array.from(document.querySelectorAll('input.scale-radio[type="radio"]'));
    if (radios.length === 0) return false;

    const groups = new Map();
    for (const r of radios) {
      if (!groups.has(r.name)) groups.set(r.name, []);
      groups.get(r.name).push(r);
    }

    let c5 = 0, c4 = 0, c3 = 0;
    for (const [, opts] of groups.entries()) {
      const targetVal = pickLevel();
      const target = opts.find((o) => o.value === targetVal) || opts[opts.length - 1];
      radioClick(target);
      if (target.value === '5') c5++;
      else if (target.value === '4') c4++;
      else c3++;
      await sleep(50);
    }

    console.log(`Đã tick ${groups.size} câu -> Mức 5: ${c5} | Mức 4: ${c4} | Mức 3: ${c3}`);
    return true;
  }

  function findSubmitButton() {
    const btns = Array.from(document.querySelectorAll('button'));
    return btns.find((b) => b.innerText && b.innerText.trim().includes('Hoàn thành'));
  }

  async function handleConfirmIfAny() {
    await sleep(500);
    const modalButtons = Array.from(document.querySelectorAll('.va-modal button, [role="dialog"] button'));
    const confirmBtn = modalButtons.find((b) => {
      const t = (b.innerText || '').trim().toLowerCase();
      return ['xác nhận', 'đồng ý', 'ok', 'gửi', 'hoàn thành', 'có'].some((k) => t.includes(k));
    });
    if (confirmBtn) {
      console.log('Phát hiện popup xác nhận -> Bấm:', confirmBtn.innerText.trim());
      fullClick(confirmBtn);
      await sleep(800);
    }
  }

  async function openClassDropdown() {
    let options = Array.from(document.querySelectorAll('.va-select-option[role="option"]'));
    if (options.length > 0) return options;

    const combobox = document.querySelector('[role="combobox"].va-select__anchor, .va-select__dropdown[role="combobox"]');
    if (!combobox) {
      console.warn('Không tìm thấy combobox "Chọn lớp học phần".');
      return [];
    }

    const targets = [
      combobox.querySelector('.va-select__toggle-icon'),
      combobox.querySelector('.va-input-wrapper__field'),
      combobox,
    ].filter(Boolean);

    for (const target of targets) {
      fullClick(target);
      options = await waitFor(() => {
        const list = Array.from(document.querySelectorAll('.va-select-option[role="option"]'));
        return list.length > 0 ? list : null;
      }, 2500, 150);
      if (options && options.length > 0) return options;
    }

    return [];
  }

  async function selectNextUnevaluatedClass() {
    const options = await openClassDropdown();
    if (!options || options.length === 0) {
      console.warn('Không mở được danh sách lớp học phần.');
      return false;
    }

    const nextOpt = options.find((opt) => {
      const txt = opt.innerText || '';
      const isSelected =
        opt.classList.contains('va-select-option--selected') ||
        opt.getAttribute('aria-selected') === 'true';
      return txt.includes('Chưa đánh giá') && !isSelected;
    });

    if (!nextOpt) {
      // Đóng dropdown lại cho gọn khi đã hết lớp
      document.body.click();
      console.log('Không còn lớp học phần nào "(Chưa đánh giá)".');
      return false;
    }

    console.log('Chuyển sang lớp:', nextOpt.innerText.replace('check', '').trim());
    fullClick(nextOpt);
    await sleep(1200);
    return true;
  }

  // === VÒNG LẶP CHÍNH ===
  console.log('=== BẮT ĐẦU TỰ ĐỘNG ĐÁNH GIÁ ===');
  let count = 0;

  while (!window.__STOP_SURVEY__) {
    const loaded = await waitFor(() => document.querySelectorAll('input.scale-radio[type="radio"]').length > 0, 5000);
    if (!loaded) {
      const moved = await selectNextUnevaluatedClass();
      if (!moved) break;
      continue;
    }

    await fillCurrentForm();
    await sleep(400);

    const submitBtn = findSubmitButton();
    if (!submitBtn) {
      console.error('Không tìm thấy nút "Hoàn thành". Dừng script.');
      break;
    }
    console.log('Bấm "Hoàn thành"...');
    fullClick(submitBtn);

    await handleConfirmIfAny();
    count++;
    console.log(`>>> Hoàn tất lớp thứ ${count}.`);

    await sleep(1500);
    const hasNext = await selectNextUnevaluatedClass();
    if (!hasNext) break;
  }

  console.log(`=== KẾT THÚC. Đã hoàn thành ${count} lớp học phần ===`);
})();
