/* ============================================================
   Gift Tag & QR Code Creator Studio
   ============================================================ */
window.CreatorStudio = (function () {
  let initialized = false;

  const els = {};

  function getDefaultBaseUrl() {
    const { protocol, origin, pathname } = window.location;
    if (protocol === 'http:' || protocol === 'https:') {
      return origin + pathname;
    }
    return 'https://your-site.example/ny2027/';
  }

  function encodeCompactPayload(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function buildShareUrl(config, overrideGame) {
    let base = (config.baseUrl || getDefaultBaseUrl()).trim();
    if (!base) base = getDefaultBaseUrl();
    // Strip existing query/hash
    base = base.split('?')[0].split('#')[0];

    const params = new URLSearchParams();
    const g = overrideGame || config.game || 'hub';
    if (g && g !== 'hub') params.set('g', g);

    const payload = {};
    if (config.to) payload.to = config.to;
    if (config.from) payload.fr = config.from;
    if (config.tone && config.tone !== 'friend') payload.t = config.tone;
    if (config.charId) payload.ch = config.charId;
    if (config.wish) payload.w = config.wish;
    if (config.coupon) payload.c = config.coupon;

    if (Object.keys(payload).length > 0) {
      params.set('d', encodeCompactPayload(payload));
    }

    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }

  function readForm() {
    return {
      baseUrl: els.baseUrl.value.trim(),
      game: els.game.value,
      to: els.to.value.trim(),
      from: els.from.value.trim(),
      charId: els.char.value,
      tone: els.tone.value,
      wish: els.wish.value.trim(),
      coupon: els.coupon.value.trim(),
    };
  }

  function getTagMeta(gameId, config) {
    const game = GameData.getGameById(gameId);
    const title = game ? `${game.emoji} ${game.title}` : '🎪 รวมมิตร 5 เกมส์ปีใหม่ 2027';
    const subtitle = game ? game.qrTeaser : 'สแกนเลือกเล่นได้ทั้ง 5 เกมส์ฮาๆ! 🎁';
    const toTxt = config.to ? `ถึง: ${config.to}` : 'ถึง: __________________';
    const fromTxt = config.from ? `จาก: ${config.from}` : 'จาก: __________________';
    return { title, subtitle, meta: `${toTxt}   ${fromTxt}` };
  }

  function updatePreview() {
    const cfg = readForm();
    const url = buildShareUrl(cfg);
    const meta = getTagMeta(cfg.game, cfg);

    els.prevTitle.textContent = meta.title;
    els.prevSubtitle.textContent = meta.subtitle;
    els.prevMeta.textContent = meta.meta;

    const charObj = GameData.pickGiverCharacter(cfg.charId);
    if (charObj) {
      els.prevElfWrap.hidden = false;
      els.prevElfImg.src = charObj.img;
      els.prevElfImg.alt = charObj.name;
      els.prevElfName.textContent = `🎁 ${charObj.name}`;
    } else {
      els.prevElfWrap.hidden = true;
    }

    try {
      const qr = MiniQR.drawToCanvas(els.qrCanvas, url, { size: 210, quiet: 3 });
      els.qrStatus.textContent = `พร้อมสแกน (QR V${qr.version} • EC-${qr.level})`;
      els.qrStatus.style.color = '#FFE28A';
    } catch (err) {
      els.qrStatus.textContent = '⚠️ ข้อความยาวเกินไป ลดคำอวยพรลงนิดนึง';
      els.qrStatus.style.color = '#FFD0D6';
    }
  }

  async function downloadSingleTagPng() {
    const cfg = readForm();
    const url = buildShareUrl(cfg);
    const meta = getTagMeta(cfg.game, cfg);
    const charObj = GameData.pickGiverCharacter(cfg.charId);

    const c = document.createElement('canvas');
    c.width = 680;
    c.height = 940;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#FFF9EE';
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.strokeStyle = '#C81E35';
    ctx.lineWidth = 6;
    ctx.setLineDash([16, 12]);
    MiniGames.roundRect(ctx, 26, 26, c.width - 52, c.height - 52, 36);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(340, 74, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#C81E35';
    ctx.stroke();

    ctx.fillStyle = '#C81E35';
    MiniGames.roundRect(ctx, 185, 114, 310, 44, 22);
    ctx.fill();
    ctx.fillStyle = '#FFE28A';
    ctx.font = '800 20px Kanit, Prompt, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HAPPY NEW YEAR 2027', 340, 143);

    ctx.fillStyle = '#241828';
    ctx.font = '800 33px Kanit, Prompt, sans-serif';
    ctx.fillText(meta.title, 340, 206);

    ctx.fillStyle = '#C81E35';
    ctx.font = '600 23px Prompt, sans-serif';
    ctx.fillText(meta.subtitle, 340, 246);

    const qrCanvas = document.createElement('canvas');
    MiniQR.drawToCanvas(qrCanvas, url, { size: 420, quiet: 3 });

    const boxSize = 440;
    const bx = (c.width - boxSize) / 2;
    const by = 276;
    ctx.fillStyle = '#FFFFFF';
    MiniGames.roundRect(ctx, bx, by, boxSize, boxSize, 26);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#F5B82E';
    ctx.stroke();

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrCanvas, bx + 18, by + 18, boxSize - 36, boxSize - 36);
    ctx.imageSmoothingEnabled = true;

    if (charObj) {
      const elfImg = await MiniGames.loadImageSafe(charObj.img);
      if (elfImg) {
        MiniGames.drawContainedImg(ctx, elfImg, 130, 795, 96, 108);
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = '#C81E35';
      ctx.font = '800 24px Kanit, Prompt, sans-serif';
      ctx.fillText(`🧝 ${charObj.name}`, 196, 782);
      ctx.fillStyle = '#4B3178';
      ctx.font = '600 22px Prompt, sans-serif';
      ctx.fillText(meta.meta, 196, 822);
      ctx.textAlign = 'center';
    } else {
      ctx.fillStyle = '#4B3178';
      ctx.font = '600 24px Prompt, sans-serif';
      ctx.fillText(meta.meta, 340, 798);
    }

    ctx.fillStyle = '#8A768F';
    ctx.font = '500 18px Prompt, sans-serif';
    ctx.fillText('📱 ใช้กล้องมือถือสแกน QR Code เพื่อเปิดการ์ดเกมส์', 340, 882);

    const a = document.createElement('a');
    a.download = `gift-tag-2027-${cfg.game}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
    if (window.showToast) window.showToast('📥 ดาวน์โหลดรูปป้าย QR เรียบร้อย!');
  }

  function triggerPrint(mode) {
    const cfg = readForm();
    const printArea = document.getElementById('print-area');
    const items =
      mode === 'all5'
        ? [...GameData.GAMES.map((g) => g.id), 'hub']
        : [cfg.game];
    const giverPool = GameData.GIVER_IDS.map((id) => GameData.getCharacterById(id)).filter(Boolean);
    const selectedChar = cfg.charId ? GameData.getCharacterById(cfg.charId) : null;

    const cardsHtml = items
      .map((gid, idx) => {
        const url = buildShareUrl(cfg, gid);
        const meta = getTagMeta(gid, cfg);
        const imgSrc = MiniQR.toDataURL(url, { size: 280, quiet: 3 });
        const elf = selectedChar || giverPool[idx % giverPool.length];
        const elfHtml = elf
          ? `<div class="print-tag-elf"><img src="${elf.img}" alt="${escapeHtml(elf.name)}" /><span>${escapeHtml(elf.name)}</span></div>`
          : '';
        return `
          <div class="print-tag">
            <div class="print-tag-hole"></div>
            <div class="print-tag-badge">HAPPY NEW YEAR 2027</div>
            <div class="print-tag-title">${escapeHtml(meta.title)}</div>
            <div class="print-tag-sub">${escapeHtml(meta.subtitle)}</div>
            <img src="${imgSrc}" alt="QR Code" />
            ${elfHtml}
            <div class="print-tag-meta">${escapeHtml(meta.meta)}</div>
          </div>
        `;
      })
      .join('');

    printArea.innerHTML = `
      <div class="print-header">
        <h1>🎁 ป้าย QR การ์ดเกมส์ปีใหม่ 2027 — ตัดตามรอยประติดกล่องของขวัญ ✂️</h1>
        <p>${mode === 'all5' ? 'ชุดรวมครบทั้ง 5 เกม + ป้ายรวมมิตร (6 ป้ายในแผ่นเดียว)' : 'ป้ายการ์ดเกมส์ติดกล่องของขวัญ'}</p>
      </div>
      <div class="print-grid ${mode === 'single' ? 'single' : ''}">
        ${cardsHtml}
      </div>
    `;

    // Small delay so data-URL images paint before print dialog opens
    setTimeout(() => window.print(), 120);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function init(onTestConfig) {
    if (initialized) {
      updatePreview();
      return;
    }
    initialized = true;

    els.baseUrl = document.getElementById('c-base-url');
    els.urlHint = document.getElementById('c-url-hint');
    els.game = document.getElementById('c-game');
    els.to = document.getElementById('c-to');
    els.from = document.getElementById('c-from');
    els.char = document.getElementById('c-char');
    els.tone = document.getElementById('c-tone');
    els.wish = document.getElementById('c-wish');
    els.coupon = document.getElementById('c-coupon');
    els.prevElfWrap = document.getElementById('prev-elf-wrap');
    els.prevElfImg = document.getElementById('prev-elf-img');
    els.prevElfName = document.getElementById('prev-elf-name');
    els.prevTitle = document.getElementById('prev-title');
    els.prevSubtitle = document.getElementById('prev-subtitle');
    els.prevMeta = document.getElementById('prev-meta');
    els.qrCanvas = document.getElementById('preview-qr-canvas');
    els.qrStatus = document.getElementById('qr-status-pill');

    // Populate giver options (น้องอั้นคนดีคนเดิม / น้องอั้น)
    GameData.GIVER_IDS.forEach((id) => {
      const ch = GameData.getCharacterById(id);
      if (!ch) return;
      const opt = document.createElement('option');
      opt.value = ch.id;
      opt.textContent = `🎁 ${ch.name}`;
      els.char.appendChild(opt);
    });
    if (!els.from.value) {
      els.from.value = 'น้องอั้นคนดีคนเดิม';
    }

    const defaultBase = getDefaultBaseUrl();
    els.baseUrl.value = defaultBase;
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      els.urlHint.textContent = '✅ ตรวจพบลิงก์เว็บอัตโนมัติ พร้อมเจน QR Code ให้สแกนได้เลย!';
    }

    ['baseUrl', 'game', 'to', 'from', 'char', 'tone', 'wish', 'coupon'].forEach((k) => {
      els[k].addEventListener('input', updatePreview);
      els[k].addEventListener('change', updatePreview);
    });

    document.querySelectorAll('#coupon-presets .chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        els.coupon.value = chip.dataset.coupon || '';
        GameAudio.pop();
        updatePreview();
      });
    });

    document.getElementById('btn-download-tag').addEventListener('click', () => {
      GameAudio.pop();
      downloadSingleTagPng();
    });

    document.getElementById('btn-print-all-5').addEventListener('click', () => {
      GameAudio.pop();
      triggerPrint('all5');
    });

    document.getElementById('btn-print-single').addEventListener('click', () => {
      GameAudio.pop();
      triggerPrint('single');
    });

    document.getElementById('btn-copy-link').addEventListener('click', async () => {
      const url = buildShareUrl(readForm());
      try {
        await navigator.clipboard.writeText(url);
        GameAudio.pop();
        if (window.showToast) window.showToast('📋 คัดลอกลิงก์การ์ดเรียบร้อย!');
      } catch (_) {
        prompt('คัดลอกลิงก์ด้านล่างได้เลย:', url);
      }
    });

    document.getElementById('btn-test-link').addEventListener('click', () => {
      GameAudio.pop();
      const cfg = readForm();
      if (onTestConfig) onTestConfig(cfg);
    });

    updatePreview();
  }

  return { init, buildShareUrl };
})();
