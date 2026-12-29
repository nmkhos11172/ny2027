/* ============================================================
   Main App Router, Hub Renderer, and Finale Greeting Card
   ============================================================ */
(function () {
  const screens = {
    hub: document.getElementById('screen-hub'),
    intro: document.getElementById('screen-intro'),
    game: document.getElementById('screen-game'),
    finale: document.getElementById('screen-finale'),
    creator: document.getElementById('screen-creator'),
  };

  const btnHome = document.getElementById('btn-home');
  const btnSound = document.getElementById('btn-sound');
  const btnCreatorTop = document.getElementById('btn-creator-top');
  const gameGrid = document.getElementById('game-grid');
  const gameStage = document.getElementById('game-stage');

  let activeCardConfig = {
    game: null,
    to: '',
    from: '',
    charId: '',
    tone: 'friend',
    wish: '',
    coupon: '',
  };

  let activeGameId = null;
  let lastFinalePayload = null;

  // Toast helper
  let toastTimer = null;
  window.showToast = function (msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  };

  function showScreen(name) {
    FestiveFX.stopFireworks();
    if (name !== 'game') MiniGames.cleanup();

    Object.entries(screens).forEach(([k, el]) => {
      el.classList.toggle('active', k === name);
    });

    btnHome.hidden = name === 'hub';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function decodeCompactPayload(b64url) {
    try {
      const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
      const bin = atob(b64 + pad);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (_) {
      return null;
    }
  }

  function parseUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const compact = params.get('d') ? decodeCompactPayload(params.get('d')) : null;
    return {
      game: params.get('g') || null,
      to: ((compact && compact.to) || params.get('to') || '').trim(),
      from: ((compact && compact.fr) || params.get('from') || '').trim(),
      charId: ((compact && compact.ch) || params.get('ch') || '').trim(),
      tone: (compact && compact.t) || params.get('t') || 'friend',
      wish: ((compact && compact.w) || params.get('w') || '').trim(),
      coupon: ((compact && compact.c) || params.get('c') || '').trim(),
    };
  }

  function renderElfParade() {
    const parade = document.getElementById('elf-parade');
    if (!parade) return;
    parade.innerHTML = GameData.CHARACTERS.map(
      (ch) => `
      <button type="button" class="elf-card" data-char="${ch.id}">
        <img src="${ch.img}" alt="${ch.name}" loading="lazy" />
        <span class="elf-card-name">${ch.name}</span>
      </button>
    `
    ).join('');

    parade.querySelectorAll('.elf-card').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        const ch = GameData.getCharacterById(btn.dataset.char);
        if (!ch) return;
        GameAudio.unlock();
        GameAudio.boing();
        if (ev.clientX) FestiveFX.burstAt(ev.clientX, ev.clientY, 16);
        window.showToast(GameData.pickQuoteFor(ch));
      });
    });
  }

  function renderHub() {
    renderElfParade();
    const pill = document.getElementById('hub-greeting-pill');
    const sub = document.getElementById('hub-sub');

    if (activeCardConfig.to) {
      pill.textContent = `🎁 ส่งถึงคุณ ${activeCardConfig.to} — สวัสดีปีใหม่ 2027!`;
      sub.textContent = activeCardConfig.from
        ? `${activeCardConfig.from} ซ่อนการ์ดอวยพรไว้ในเกมส์ด้านล่าง เลือกเล่นสักเกมเพื่อปลดล็อคเลย!`
        : 'มีคนซ่อนคำอวยพรปีใหม่ 2027 ไว้ในเกมส์ด้านล่าง เลือกเล่นเพื่อปลดล็อคเลย!';
    } else {
      pill.textContent = '🎆 สวัสดีปีใหม่ 2027!';
      sub.textContent = 'เลือก 1 เกมด้านล่าง (หรือสุ่มเลย!) เพื่อปลดล็อคคำอวยพรและเซอร์ไพรส์ปีใหม่ 🎁';
    }

    gameGrid.innerHTML = GameData.GAMES.map(
      (g) => `
      <button type="button" class="game-card" data-game="${g.id}">
        <div class="game-card-icon" style="background:${g.iconBg}">${g.emoji}</div>
        <div class="game-card-body">
          <span class="game-card-tag" style="background:${g.tagBg}; color:${g.tagColor}">${g.tag}</span>
          <h3 class="game-card-title">${g.title}</h3>
          <p class="game-card-desc">${g.desc}</p>
        </div>
        <span class="game-card-go">▶</span>
      </button>
    `
    ).join('');

    gameGrid.querySelectorAll('.game-card').forEach((card) => {
      card.addEventListener('click', () => {
        GameAudio.unlock();
        GameAudio.pop();
        startGame(card.dataset.game);
      });
    });
  }

  function showIntroForGame(gameId) {
    const g = GameData.getGameById(gameId);
    if (!g) {
      renderHub();
      showScreen('hub');
      return;
    }
    activeGameId = gameId;
    const introElf =
      (activeCardConfig.charId && GameData.getCharacterById(activeCardConfig.charId)) ||
      GameData.pickRandomCharacter();
    document.getElementById('intro-char-img').src = introElf.img;
    document.getElementById('intro-char-img').alt = introElf.name;
    document.getElementById('intro-char-name').textContent = `${g.emoji} ${introElf.name}`;
    document.getElementById('intro-to').textContent = activeCardConfig.to
      ? `ส่งถึงคุณ ${activeCardConfig.to} 💌`
      : 'ส่งถึงเจ้าของกล่องของขวัญใบนี้ 💌';
    document.getElementById('intro-game-title').textContent = g.title;
    document.getElementById('intro-game-desc').textContent = g.desc;
    document.getElementById('intro-from').textContent = activeCardConfig.from
      ? `จาก ${activeCardConfig.from}`
      : '';
    showScreen('intro');
  }

  function startGame(gameId) {
    const g = GameData.getGameById(gameId) || GameData.GAMES[0];
    activeGameId = g.id;
    document.getElementById('game-kicker').textContent = `เกมส์ที่ ${g.num} • ${g.tag}`;
    document.getElementById('game-title').textContent = `${g.emoji} ${g.title}`;
    showScreen('game');

    const preferredChar = activeCardConfig.charId
      ? GameData.getCharacterById(activeCardConfig.charId)
      : null;

    MiniGames.launch(
      g.id,
      gameStage,
      (result) => {
        showFinale(result);
      },
      preferredChar
    );
  }

  function showFinale(result) {
    const wishText = GameData.pickWish(activeCardConfig);
    const fromText = GameData.pickFrom(activeCardConfig);
    const toTitle = activeCardConfig.to
      ? `สวัสดีปีใหม่ 2027 นะคุณ ${activeCardConfig.to}!`
      : 'สวัสดีปีใหม่ 2027!';
    const featuredChar =
      result.featuredChar ||
      (activeCardConfig.charId && GameData.getCharacterById(activeCardConfig.charId)) ||
      GameData.pickRandomCharacter();

    lastFinalePayload = {
      icon: result.icon || '🎉',
      featuredChar,
      resultTag: result.resultTag || '',
      toTitle,
      wishText,
      extra: result.extra || '',
      coupon: activeCardConfig.coupon || '',
      fromText,
    };

    const charWrap = document.getElementById('finale-char-wrap');
    const iconEl = document.getElementById('finale-icon');
    if (featuredChar) {
      charWrap.hidden = false;
      iconEl.hidden = true;
      document.getElementById('finale-char-img').src = featuredChar.img;
      document.getElementById('finale-char-img').alt = featuredChar.name;
      document.getElementById('finale-char-name').textContent = `🧝 ${featuredChar.name}`;
    } else {
      charWrap.hidden = true;
      iconEl.hidden = false;
      iconEl.textContent = lastFinalePayload.icon;
    }
    const resTag = document.getElementById('finale-result-tag');
    resTag.textContent = lastFinalePayload.resultTag;
    resTag.hidden = !lastFinalePayload.resultTag;

    document.getElementById('finale-to').textContent = lastFinalePayload.toTitle;
    document.getElementById('finale-wish').textContent = lastFinalePayload.wishText;

    const extraEl = document.getElementById('finale-extra');
    extraEl.textContent = lastFinalePayload.extra;
    extraEl.hidden = !lastFinalePayload.extra;

    const couponBox = document.getElementById('coupon-box');
    const couponText = document.getElementById('coupon-text');
    const btnClaim = document.getElementById('btn-claim-coupon');
    const stamp = document.getElementById('coupon-stamp');

    if (lastFinalePayload.coupon) {
      couponBox.hidden = false;
      couponText.textContent = lastFinalePayload.coupon;
      btnClaim.hidden = false;
      stamp.hidden = true;
    } else {
      couponBox.hidden = true;
    }

    document.getElementById('finale-from').textContent = lastFinalePayload.fromText;

    showScreen('finale');
    GameAudio.fanfare();
    FestiveFX.celebrate();
  }

  async function exportFinaleCardPng() {
    if (!lastFinalePayload) return;
    const p = lastFinalePayload;
    const c = document.createElement('canvas');
    c.width = 720;
    c.height = 1080;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 720, 1080);
    grad.addColorStop(0, '#B5162E');
    grad.addColorStop(0.5, '#8A0E22');
    grad.addColorStop(1, '#580614');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 720, 1080);

    ctx.fillStyle = 'rgba(255, 226, 138, 0.25)';
    for (let i = 0; i < 28; i++) {
      ctx.beginPath();
      ctx.arc((i * 97) % 720, (i * 151) % 1080, 4 + (i % 5), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#FFFDF7';
    MiniGames.roundRect(ctx, 44, 54, 632, 972, 36);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#F5B82E';
    ctx.stroke();

    ctx.fillStyle = '#C81E35';
    MiniGames.roundRect(ctx, 160, 88, 400, 48, 24);
    ctx.fill();
    ctx.fillStyle = '#FFE28A';
    ctx.font = '800 22px Kanit, Prompt, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎆 HAPPY NEW YEAR 2027 🎆', 360, 120);

    let yCursor = 328;
    if (p.featuredChar) {
      const elfImg = await MiniGames.loadImageSafe(p.featuredChar.img);
      if (elfImg) {
        MiniGames.drawContainedImg(ctx, elfImg, 360, 224, 175, 165);
      }
      ctx.fillStyle = '#C81E35';
      MiniGames.roundRect(ctx, 250, 310, 220, 36, 18);
      ctx.fill();
      ctx.fillStyle = '#FFE28A';
      ctx.font = '700 20px Kanit, Prompt, sans-serif';
      ctx.fillText(`🧝 ${p.featuredChar.name}`, 360, 335);
      yCursor = 384;
    } else {
      ctx.font = '76px sans-serif';
      ctx.fillText(p.icon, 360, 244);
      yCursor = 290;
    }

    if (p.resultTag) {
      ctx.fillStyle = '#FFF0D1';
      MiniGames.roundRect(ctx, 90, yCursor - 26, 540, 40, 20);
      ctx.fill();
      ctx.fillStyle = '#931125';
      ctx.font = '700 19px Prompt, sans-serif';
      ctx.fillText(p.resultTag.slice(0, 44), 360, yCursor);
      yCursor += 52;
    }

    ctx.fillStyle = '#C81E35';
    ctx.font = '800 32px Kanit, Prompt, sans-serif';
    yCursor = MiniGames.wrapCanvasText(ctx, p.toTitle, 360, yCursor + 8, 540, 40) + 24;

    ctx.fillStyle = '#FFFFFF';
    MiniGames.roundRect(ctx, 80, yCursor, 560, 250, 22);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#F5B82E';
    ctx.stroke();

    ctx.fillStyle = '#241828';
    ctx.font = '500 24px Prompt, sans-serif';
    MiniGames.wrapCanvasText(ctx, p.wishText, 360, yCursor + 48, 500, 36);
    yCursor += 274;

    if (p.coupon) {
      ctx.fillStyle = '#FFF3CC';
      MiniGames.roundRect(ctx, 96, yCursor, 528, 100, 18);
      ctx.fill();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = '#C81E35';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#C81E35';
      ctx.font = '700 18px Prompt, sans-serif';
      ctx.fillText('🎟️ คูปองพิเศษแถมท้ายกล่อง', 360, yCursor + 34);
      ctx.fillStyle = '#241828';
      ctx.font = '800 25px Kanit, Prompt, sans-serif';
      ctx.fillText(p.coupon, 360, yCursor + 72);
    }

    ctx.fillStyle = '#6E5C72';
    ctx.font = '700 23px Prompt, sans-serif';
    ctx.fillText(p.fromText, 360, 990);

    const a = document.createElement('a');
    a.download = 'happy-new-year-2027-card.png';
    a.href = c.toDataURL('image/png');
    a.click();
    window.showToast('📸 เซฟการ์ดปีใหม่ 2027 เรียบร้อย!');
  }

  function openCreator() {
    showScreen('creator');
    CreatorStudio.init((testCfg) => {
      activeCardConfig = {
        game: testCfg.game === 'hub' ? null : testCfg.game,
        to: testCfg.to,
        from: testCfg.from,
        charId: testCfg.charId,
        tone: testCfg.tone,
        wish: testCfg.wish,
        coupon: testCfg.coupon,
      };
      if (activeCardConfig.game) {
        showIntroForGame(activeCardConfig.game);
      } else {
        renderHub();
        showScreen('hub');
      }
      window.showToast('▶️ กำลังพรีวิวการ์ดที่คุณตั้งค่าไว้!');
    });
  }

  // Global Wire-up
  btnHome.addEventListener('click', () => {
    GameAudio.pop();
    renderHub();
    showScreen('hub');
  });

  btnSound.addEventListener('click', () => {
    const muted = GameAudio.toggleMute();
    btnSound.textContent = muted ? '🔇' : '🔊';
    window.showToast(muted ? '🔇 ปิดเสียงแล้ว' : '🔊 เปิดเสียงเอฟเฟกต์แล้ว');
  });

  btnCreatorTop.addEventListener('click', () => {
    GameAudio.pop();
    openCreator();
  });

  document.getElementById('btn-open-creator').addEventListener('click', () => {
    GameAudio.pop();
    openCreator();
  });

  document.getElementById('btn-random-game').addEventListener('click', () => {
    GameAudio.unlock();
    GameAudio.boing();
    const list = GameData.GAMES;
    const pick = list[Math.floor(Math.random() * list.length)];
    window.showToast(`🎲 สุ่มได้: ${pick.emoji} ${pick.title}!`);
    startGame(pick.id);
  });

  document.getElementById('btn-start-scanned-game').addEventListener('click', () => {
    GameAudio.unlock();
    GameAudio.pop();
    startGame(activeGameId || 'box');
  });

  document.getElementById('btn-intro-see-all').addEventListener('click', () => {
    GameAudio.pop();
    renderHub();
    showScreen('hub');
  });

  document.getElementById('btn-restart-game').addEventListener('click', () => {
    GameAudio.pop();
    if (activeGameId) startGame(activeGameId);
  });

  document.getElementById('btn-claim-coupon').addEventListener('click', () => {
    GameAudio.stamp();
    FestiveFX.burstCenter(40);
    document.getElementById('btn-claim-coupon').hidden = true;
    document.getElementById('coupon-stamp').hidden = false;
    window.showToast('🎟️ ปั๊มรับสิทธิ์แล้ว! แคปจอไว้ทวงได้เลย 😂');
  });

  document.getElementById('btn-save-card-img').addEventListener('click', () => {
    GameAudio.pop();
    exportFinaleCardPng();
  });

  document.getElementById('btn-finale-replay').addEventListener('click', () => {
    GameAudio.pop();
    if (activeGameId) startGame(activeGameId);
  });

  document.getElementById('btn-finale-hub').addEventListener('click', () => {
    GameAudio.pop();
    renderHub();
    showScreen('hub');
  });

  // Boot
  activeCardConfig = parseUrlParams();
  if (activeCardConfig.game && GameData.getGameById(activeCardConfig.game)) {
    showIntroForGame(activeCardConfig.game);
  } else {
    renderHub();
    showScreen('hub');
  }
})();
