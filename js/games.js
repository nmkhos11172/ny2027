/* ============================================================
   All 5 Funny New Year 2027 Mini-Games (Featuring 18 Team Elves!)
   ============================================================ */
window.MiniGames = (function () {
  let cleanups = [];

  function registerCleanup(fn) {
    cleanups.push(fn);
  }

  function cleanup() {
    while (cleanups.length > 0) {
      const fn = cleanups.pop();
      try {
        fn();
      } catch (_) {}
    }
  }

  function vibrate(ms) {
    if (navigator.vibrate) {
      try {
        navigator.vibrate(ms);
      } catch (_) {}
    }
  }

  function loadImageSafe(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawContainedImg(ctx, img, cx, cy, maxW, maxH) {
    if (!img || !img.naturalWidth) return;
    const ratio = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
    const w = img.naturalWidth * ratio;
    const h = img.naturalHeight * ratio;
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
  }

  /* ----------------------------------------------------------
     GAME 1: กล่องของขวัญเจ้าปัญหา (Unopenable Gift Box)
     ---------------------------------------------------------- */
  function startBox(stage, onComplete, preferredChar) {
    let phase = 1;
    let dodges = 0;
    let rejectClicks = 0;
    let wakePower = 0;
    let cuts = 0;
    let cutTimeLeft = 5.0;
    let cutTimer = null;

    const picked = GameData.pickRandomCharacters(3);
    const guardElf = preferredChar || picked[0];
    const sleepElf = picked.find((c) => c.id !== guardElf.id) || picked[1];
    const ribbonElf = picked.find((c) => c.id !== guardElf.id && c.id !== sleepElf.id) || picked[2];

    const dodgeLines = [
      `${guardElf.name}: "ว้าย กดไม่โดน! นิ้วสั้นเหรอเรา? 😜"`,
      `${guardElf.name}: "เร็วกว่านี้หน่อย ปี 2027 จะมาแล้วนะ!"`,
      `${guardElf.name}: "เกือบแล้วๆ อีกนิดเดียว (มั้ง) 😂"`,
      `${guardElf.name}: "อ่ะๆ ยอมให้กดก็ได้ สงสาร!"`,
    ];

    const rejectLines = [
      `${guardElf.name}: "ไม่ให้ปฏิเสธ! รับไปเดี๋ยวนี้ 😤"`,
      `${guardElf.name}: "กดไม่ได้หรอก บังคับรับ! 🎁"`,
      'ปุ่มนี้พังแล้ว กดเปิดกล่องซะ!',
    ];

    function renderStage1() {
      stage.innerHTML = `
        <div class="box-arena">
          <div class="speech-bubble" id="box-speech">
            ด่าน 1/3: <strong>${guardElf.name}</strong> เฝ้ากล่องอยู่! แตะปุ่มสีทองเพื่อเปิดกล่องรับพรปีใหม่ 2027 🎁
          </div>
          <div class="char-figure" id="box-icon">
            <img src="${guardElf.img}" alt="${guardElf.name}" class="char-img-md" />
            <div class="char-name-badge">${guardElf.name}</div>
          </div>
          <div class="dodge-zone" id="dodge-zone">
            <button class="btn btn-gold btn-dodge" id="btn-open-gift">🎁 เปิดรับพรปีใหม่!</button>
            <button class="btn btn-sm btn-outline" id="btn-reject-gift">ไม่เอาของขวัญ</button>
          </div>
        </div>
      `;

      const speech = stage.querySelector('#box-speech');
      const zone = stage.querySelector('#dodge-zone');
      const btnOpen = stage.querySelector('#btn-open-gift');
      const btnReject = stage.querySelector('#btn-reject-gift');
      const boxIcon = stage.querySelector('#box-icon');

      btnOpen.addEventListener('click', () => {
        GameAudio.unlock();
        if (dodges < 4) {
          GameAudio.boing();
          vibrate(25);
          speech.textContent = dodgeLines[dodges];
          dodges++;
          const zW = Math.max(180, zone.clientWidth - btnOpen.offsetWidth - 16);
          const zH = Math.max(90, zone.clientHeight - btnOpen.offsetHeight - 16);
          const nx = Math.floor(Math.random() * zW) - zW / 2;
          const ny = Math.floor(Math.random() * zH) - zH / 2;
          btnOpen.style.transform = `translate(${nx}px, ${ny}px) scale(${1 + dodges * 0.04})`;
          boxIcon.classList.remove('shake-anim');
          void boxIcon.offsetWidth;
          boxIcon.classList.add('shake-anim');
        } else {
          GameAudio.pop();
          phase = 2;
          renderStage2();
        }
      });

      btnReject.addEventListener('click', () => {
        GameAudio.buzz();
        vibrate(40);
        speech.textContent = rejectLines[Math.min(rejectClicks, rejectLines.length - 1)];
        rejectClicks++;
        const scale = Math.max(0.45, 1 - rejectClicks * 0.22);
        btnReject.style.transform = `scale(${scale})`;
        btnReject.style.opacity = Math.max(0.25, 1 - rejectClicks * 0.25);
        if (rejectClicks >= 3) {
          btnReject.disabled = true;
          btnReject.textContent = 'ปุ่มนี้ลาพักร้อน 🏖️';
        }
      });
    }

    function renderStage2() {
      wakePower = 0;
      stage.innerHTML = `
        <div class="box-arena">
          <div class="speech-bubble" id="box-speech">
            ด่าน 2/3: อ้าว! <strong>${sleepElf.name}</strong> เผลอหลับทับกล่อง 😴<br/>เขย่ามือถือแรงๆ หรือรัวตบปลุกด่วน!
          </div>
          <div class="char-figure sleeping" id="box-icon" style="cursor:pointer;">
            <span class="box-zzz">Zzz</span>
            <img src="${sleepElf.img}" alt="${sleepElf.name}" class="char-img-md" />
            <div class="char-name-badge">${sleepElf.name}</div>
          </div>
          <div style="width:100%; display:flex; flex-direction:column; gap:10px; align-items:center;">
            <div class="progress-track">
              <div class="progress-fill" id="wake-fill"></div>
            </div>
            <button class="btn btn-crimson btn-lg" id="btn-slap-box">
              👋 ปลุก ${sleepElf.name}! (0%)
            </button>
          </div>
        </div>
      `;

      const speech = stage.querySelector('#box-speech');
      const boxIcon = stage.querySelector('#box-icon');
      const fill = stage.querySelector('#wake-fill');
      const btnSlap = stage.querySelector('#btn-slap-box');

      function addWake(amount) {
        if (phase !== 2) return;
        wakePower = Math.min(100, wakePower + amount);
        GameAudio.rattle();
        vibrate(20);
        fill.style.width = `${wakePower}%`;
        btnSlap.textContent = `👋 ปลุก ${sleepElf.name}! (${Math.round(wakePower)}%)`;
        boxIcon.classList.remove('shake-anim');
        void boxIcon.offsetWidth;
        boxIcon.classList.add('shake-anim');

        if (wakePower >= 35 && wakePower < 70) {
          speech.textContent = `${sleepElf.name}: "งึมงำ... ขออีก 5 นาทีนะ... 😴"`;
        } else if (wakePower >= 70 && wakePower < 100) {
          speech.textContent = `${sleepElf.name}: "โอ๊ยๆ ตื่นแล้ว! อย่าตบแรง เดี๋ยวหมวกเอลฟ์เบี้ยว! 😵"`;
        } else if (wakePower >= 100) {
          phase = 3;
          GameAudio.pop();
          renderStage3();
        }
      }

      btnSlap.addEventListener('click', () => addWake(14));
      boxIcon.addEventListener('click', () => addWake(14));

      let lastShake = 0;
      const onMotion = (e) => {
        const acc = e.accelerationIncludingGravity;
        if (!acc) return;
        const mag = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
        const now = Date.now();
        if (mag > 26 && now - lastShake > 180) {
          lastShake = now;
          addWake(18);
        }
      };
      window.addEventListener('devicemotion', onMotion);
      registerCleanup(() => window.removeEventListener('devicemotion', onMotion));
    }

    function renderStage3() {
      cuts = 0;
      cutTimeLeft = 5.0;
      const targetCuts = 10;

      stage.innerHTML = `
        <div class="box-arena">
          <div class="speech-bubble" id="box-speech">
            ด่านสุดท้าย 3/3: <strong>${ribbonElf.name}</strong> จับเวลาอยู่! รัวตัดโบว์ ${targetCuts} ที ใน 5 วิ! ✂️
          </div>
          <div class="timer-pill" id="cut-timer">⏱️ 5.0 วิ</div>
          <div class="char-figure" id="box-icon" style="cursor:pointer;">
            <img src="${ribbonElf.img}" alt="${ribbonElf.name}" class="char-img-md" />
            <div class="char-name-badge">🎀 ${ribbonElf.name}</div>
          </div>
          <div class="ribbon-cut-area">
            <div class="progress-track">
              <div class="progress-fill" id="cut-fill"></div>
            </div>
            <button class="btn btn-gold btn-lg" id="btn-cut">
              ✂️ รัวตัดโบว์! (0 / ${targetCuts})
            </button>
          </div>
        </div>
      `;

      const speech = stage.querySelector('#box-speech');
      const timerEl = stage.querySelector('#cut-timer');
      const fill = stage.querySelector('#cut-fill');
      const btnCut = stage.querySelector('#btn-cut');
      const boxIcon = stage.querySelector('#box-icon');

      function finishBox(won) {
        if (cutTimer) {
          clearInterval(cutTimer);
          cutTimer = null;
        }
        btnCut.disabled = true;
        GameAudio.fanfare();
        FestiveFX.burstCenter(70);
        speech.textContent = won
          ? `✂️ โบว์ขาดกระจุย! ${ribbonElf.name} ปรบมือให้รัวๆ เปิดรับคำอวยพรเลย!`
          : `${ribbonElf.name}: "ช้าไปนิด เดี๋ยวช่วยแกะให้ก็ได้ สงสาร 😂 เปิดกล่องเลย!"`;
        setTimeout(() => {
          onComplete({
            icon: '🎁',
            featuredChar: guardElf,
            resultTag: won ? '🏆 พิชิตกล่องเจ้าปัญหาสำเร็จ!' : '😂 ผ่านด่านด้วยความเมตตาของเอลฟ์',
            extra: won
              ? `ผ่านด่าน ${guardElf.name}, ${sleepElf.name} และ ${ribbonElf.name} มาได้ นิ้วไวระดับเทพเจ้า!`
              : `${ribbonElf.name} ใจดีช่วยแกะให้ ปี 2027 ขอให้ทุกอย่างง่ายกว่าการเปิดกล่องนี้ 100 เท่า!`,
          });
        }, 1250);
      }

      cutTimer = setInterval(() => {
        cutTimeLeft = Math.max(0, cutTimeLeft - 0.1);
        timerEl.textContent = `⏱️ ${cutTimeLeft.toFixed(1)} วิ`;
        if (cutTimeLeft <= 0) {
          finishBox(false);
        }
      }, 100);
      registerCleanup(() => {
        if (cutTimer) clearInterval(cutTimer);
      });

      function doCut(ev) {
        if (cuts >= targetCuts) return;
        cuts++;
        GameAudio.bonk();
        vibrate(15);
        fill.style.width = `${(cuts / targetCuts) * 100}%`;
        btnCut.textContent = `✂️ รัวตัดโบว์! (${cuts} / ${targetCuts})`;
        boxIcon.classList.remove('shake-anim');
        void boxIcon.offsetWidth;
        boxIcon.classList.add('shake-anim');
        if (ev && ev.clientX) FestiveFX.burstAt(ev.clientX, ev.clientY, 10);
        if (cuts >= targetCuts) {
          finishBox(true);
        }
      }

      btnCut.addEventListener('click', doCut);
      boxIcon.addEventListener('click', doCut);
    }

    renderStage1();
  }

  /* ----------------------------------------------------------
     GAME 2: วงล้อล็อคมง 2027 (Rigged Lucky Wheel + Troll Elf!)
     ---------------------------------------------------------- */
  function startWheel(stage, onComplete, preferredChar) {
    let segments = GameData.WHEEL_SEGMENTS.map((s) => ({ ...s }));
    let currentAngle = 0;
    let spinning = false;
    let round = 0;
    let rafId = null;

    const trollElf1 = preferredChar || GameData.pickRandomCharacter();
    const trollElf2 = GameData.pickRandomCharacter([trollElf1.id]);

    stage.innerHTML = `
      <div class="speech-bubble" id="wheel-speech">
        หมุนวงล้อลุ้นรางวัลใหญ่ปี 2027! มีทั้งทอง 10 บาทและเงินสด 1 ล้าน!! ✨
      </div>
      <div class="wheel-wrap">
        <div class="wheel-pointer"></div>
        <canvas id="wheel-canvas" width="300" height="300"></canvas>
        <div class="troll-elf" id="troll-elf">
          <img id="troll-elf-img" src="${trollElf1.img}" alt="${trollElf1.name}" />
          <div class="char-name-badge" id="troll-elf-name">🖐️ ${trollElf1.name}</div>
        </div>
      </div>
      <div id="wheel-controls" style="width:100%; display:flex; flex-direction:column; gap:8px;">
        <button class="btn btn-gold btn-lg" id="btn-spin-wheel">🎰 หมุนเลย! ลุ้นทอง 10 บาท</button>
      </div>
    `;

    const canvas = stage.querySelector('#wheel-canvas');
    const ctx = canvas.getContext('2d');
    const speech = stage.querySelector('#wheel-speech');
    const trollElfEl = stage.querySelector('#troll-elf');
    const trollElfImg = stage.querySelector('#troll-elf-img');
    const trollElfName = stage.querySelector('#troll-elf-name');
    const controls = stage.querySelector('#wheel-controls');

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = 300 * dpr;
    canvas.height = 300 * dpr;
    ctx.scale(dpr, dpr);

    function computeSlices() {
      const totalW = segments.reduce((acc, s) => acc + s.weight, 0);
      let cursor = 0;
      return segments.map((s) => {
        const span = (s.weight / totalW) * Math.PI * 2;
        const start = cursor;
        cursor += span;
        return { ...s, start, end: cursor, mid: start + span / 2 };
      });
    }

    function drawWheel(angle) {
      const cx = 150;
      const cy = 150;
      const r = 146;
      const slices = computeSlices();

      ctx.clearRect(0, 0, 300, 300);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      for (const sl of slices) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r, sl.start, sl.end);
        ctx.closePath();
        ctx.fillStyle = sl.bg;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        ctx.save();
        ctx.rotate(sl.mid);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = sl.text;
        ctx.font = sl.isGift ? '700 11px Prompt, sans-serif' : '700 12.5px Prompt, sans-serif';
        ctx.fillText(`${sl.emoji} ${sl.label}`, r - 12, 0);
        ctx.restore();
      }

      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fillStyle = '#C81E35';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFE28A';
      ctx.stroke();
      ctx.fillStyle = '#FFE28A';
      ctx.font = '800 12px Kanit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('2027', 0, 1);

      ctx.restore();
    }

    function angleToBringSliceToTop(sliceMid) {
      return -Math.PI / 2 - sliceMid;
    }

    function animateAngle(from, to, duration, easeFn, onTick, onDone) {
      const startTime = performance.now();
      let lastSector = -1;

      function frame(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = easeFn(t);
        currentAngle = from + (to - from) * eased;
        drawWheel(currentAngle);

        const sector = Math.floor(((currentAngle % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 4));
        if (sector !== lastSector) {
          lastSector = sector;
          if (onTick) onTick();
        }

        if (t < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          rafId = null;
          if (onDone) onDone();
        }
      }
      rafId = requestAnimationFrame(frame);
    }

    registerCleanup(() => {
      if (rafId) cancelAnimationFrame(rafId);
    });

    function runSpin() {
      if (spinning) return;
      GameAudio.unlock();
      spinning = true;
      round++;
      trollElfEl.classList.remove('slap');

      const slices = computeSlices();
      const targetFakeIdx = round === 1 ? 0 : 2;
      const giftSlice = slices[slices.length - 1];
      const fakeSlice = slices[targetFakeIdx];

      controls.innerHTML = `<button class="btn btn-outline btn-lg" disabled>🌀 กำลังหมุน... ลุ้นๆๆ!</button>`;
      speech.textContent = round === 1 ? 'หมุนติ้วๆ ขอทองคำ 10 บาทเพี้ยง!! 🙏' : 'รอบนี้เอาจริงนะ ขอเงินสด 1 ล้าน!! 💵';

      const baseTarget = angleToBringSliceToTop(fakeSlice.mid);
      const turns = Math.PI * 2 * 6;
      const normCurrent = currentAngle % (Math.PI * 2);
      const finalFakeAngle = currentAngle - normCurrent + turns + baseTarget;

      const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

      animateAngle(
        currentAngle,
        finalFakeAngle,
        3200,
        easeOutQuart,
        () => GameAudio.tick(),
        () => {
          if (round === 1) {
            speech.textContent = '😱 โอ้โห!! เข็มหยุดที่ "ทองคำ 10 บาท" แล้ว!!';
            GameAudio.pop();
            setTimeout(() => {
              trollElfImg.src = trollElf1.img;
              trollElfImg.alt = trollElf1.name;
              trollElfName.textContent = `🖐️ ${trollElf1.name}`;
              trollElfEl.classList.add('slap');
              GameAudio.screech();
              vibrate([40, 30, 60]);
              const giftTargetBase = angleToBringSliceToTop(giftSlice.mid);
              let delta = ((giftTargetBase - currentAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
              if (delta > Math.PI) delta -= Math.PI * 2;
              animateAngle(
                currentAngle,
                currentAngle + delta,
                480,
                (t) => 1 - Math.pow(1 - t, 3),
                null,
                () => {
                  spinning = false;
                  FestiveFX.burstCenter(55);
                  GameAudio.fanfare();
                  speech.innerHTML =
                    `อุ๊ย! <strong>${trollElf1.name}</strong> มือลั่นปัดวงล้อให้~ 😂<br/><strong>ยินดีด้วย! คุณได้ "ของขวัญในกล่องตรงหน้า" (ห้ามคืน!)</strong>`;
                  controls.innerHTML = `
                    <button class="btn btn-gold btn-lg" id="btn-wheel-finish">🎁 ยอมรับชะตากรรม & เปิดคำอวยพร</button>
                    <button class="btn btn-outline" id="btn-wheel-retry">😤 ไม่ยอม! ขอหมุนใหม่อีกรอบ!</button>
                  `;
                  controls.querySelector('#btn-wheel-finish').addEventListener('click', () => {
                    onComplete({
                      icon: '🎰',
                      featuredChar: trollElf1,
                      resultTag: '🎁 รางวัลใหญ่: ของขวัญในกล่องตรงหน้า!',
                      extra: `เกือบได้ทอง 10 บาทแล้วเชียว แต่ ${trollElf1.name} บอกว่ากล่องนี้มีค่าทางใจมากกว่า! 😂`,
                    });
                  });
                  controls.querySelector('#btn-wheel-retry').addEventListener('click', runSpin);
                }
              );
            }, 850);
          } else {
            speech.textContent = '😱 เย้!! รอบนี้ได้ "เงินสด 1 ล้าน" แน่นอน... เดี๋ยวนะ?!';
            setTimeout(() => {
              trollElfImg.src = trollElf2.img;
              trollElfImg.alt = trollElf2.name;
              trollElfName.textContent = `😜 ${trollElf2.name}`;
              trollElfEl.classList.add('slap');
              GameAudio.boing();
              vibrate(70);
              segments = segments.map((s) => ({
                ...s,
                label: 'ของขวัญในกล่องนี้',
                emoji: '🎁',
                bg: '#C81E35',
                text: '#FFE28A',
                isGift: true,
              }));
              drawWheel(currentAngle);
              FestiveFX.burstCenter(65);
              GameAudio.fanfare();
              spinning = false;
              speech.innerHTML =
                `แฮ่~ <strong>${trollElf2.name}</strong> แอบเปลี่ยนวงล้อให้หมดแล้ว! 😂<br/><strong>หมุนกี่รอบก็ได้กล่องนี้แหละ รับไปเลยจ้า!</strong>`;
              controls.innerHTML = `
                <button class="btn btn-gold btn-lg" id="btn-wheel-finish">😂 โอเค ยอมแล้ว เปิดการ์ดอวยพร!</button>
              `;
              controls.querySelector('#btn-wheel-finish').addEventListener('click', () => {
                onComplete({
                  icon: '🎰',
                  featuredChar: trollElf2,
                  resultTag: '👑 ผู้ถูกล็อคมงประจำปี 2027!',
                  extra: `โดนทั้ง ${trollElf1.name} และ ${trollElf2.name} ร่วมมือกันล็อคมง 100%! 🤣`,
                });
              });
            }, 800);
          }
        }
      );
    }

    drawWheel(currentAngle);
    stage.querySelector('#btn-spin-wheel').addEventListener('click', runSpin);
  }

  /* ----------------------------------------------------------
     GAME 3: ตบความซวยปี 2026 ทิ้ง! (Whack-a-2026 + Don't Hit Team Elves!)
     ---------------------------------------------------------- */
  function startWhack(stage, onComplete, preferredChar) {
    let score = 0;
    let timeLeft = 15;
    let running = false;
    let spawnTimer = null;
    let clockTimer = null;
    let hitElves = 0;
    const holeTimers = new Array(9).fill(null);
    const holeState = new Array(9).fill(null);

    stage.innerHTML = `
      <div class="speech-bubble" id="whack-speech">
        รัวจิ้มตบความซวยปี 2026 (บิลค่าไฟ / งานด่วน) ให้เกลี้ยง!<br/>⚠️ <strong>ห้ามเผลอตบแก๊งเอลฟ์ที่โผล่มาแจกโบนัสนะ! (-15 แต้ม)</strong>
      </div>
      <div class="whack-hud">
        <div class="hud-pill">⏱️ เวลา <strong id="whack-time">15</strong> วิ</div>
        <div class="hud-pill">💥 คะแนน <strong id="whack-score">0</strong></div>
      </div>
      <div class="whack-grid" id="whack-grid">
        ${Array.from({ length: 9 })
          .map(
            (_, i) => `
          <button type="button" class="whack-hole" data-idx="${i}">
            <div class="whack-item"></div>
          </button>`
          )
          .join('')}
      </div>
      <button class="btn btn-crimson btn-lg" id="btn-whack-start">🥊 เริ่มตบความซวยปี 2026!</button>
    `;

    const speech = stage.querySelector('#whack-speech');
    const timeEl = stage.querySelector('#whack-time');
    const scoreEl = stage.querySelector('#whack-score');
    const startBtn = stage.querySelector('#btn-whack-start');
    const holes = Array.from(stage.querySelectorAll('.whack-hole'));

    function clearAllTimers() {
      if (spawnTimer) clearInterval(spawnTimer);
      if (clockTimer) clearInterval(clockTimer);
      holeTimers.forEach((t, i) => {
        if (t) clearTimeout(t);
        holeTimers[i] = null;
      });
      spawnTimer = null;
      clockTimer = null;
    }

    registerCleanup(clearAllTimers);

    function hideHole(idx) {
      holeState[idx] = null;
      holes[idx].classList.remove('up', 'bad', 'good');
      if (holeTimers[idx]) {
        clearTimeout(holeTimers[idx]);
        holeTimers[idx] = null;
      }
    }

    function spawnOne() {
      const free = [];
      for (let i = 0; i < 9; i++) {
        if (!holeState[i]) free.push(i);
      }
      if (free.length === 0) return;
      const idx = free[Math.floor(Math.random() * free.length)];
      const isGood = Math.random() < 0.3;
      const hole = holes[idx];
      const itemEl = hole.querySelector('.whack-item');

      if (isGood) {
        const char = GameData.pickRandomCharacter();
        holeState[idx] = { isGood: true, char };
        itemEl.innerHTML = `
          <img src="${char.img}" alt="${char.name}" class="whack-char-img" />
          <span class="whack-label">${char.name}</span>
        `;
      } else {
        const item = GameData.WHACK_BAD[Math.floor(Math.random() * GameData.WHACK_BAD.length)];
        holeState[idx] = { isGood: false, item };
        itemEl.innerHTML = `
          <span class="whack-emoji">${item.emoji}</span>
          <span class="whack-label">${item.label}</span>
        `;
      }

      hole.classList.remove('bad', 'good');
      hole.classList.add('up', isGood ? 'good' : 'bad');

      const stayMs = isGood ? 1150 : 950 + Math.random() * 350;
      holeTimers[idx] = setTimeout(() => hideHole(idx), stayMs);
    }

    function floatText(hole, txt, color) {
      const el = document.createElement('div');
      el.className = 'float-score';
      el.textContent = txt;
      el.style.color = color;
      el.style.left = '50%';
      el.style.top = '28%';
      el.style.transform = 'translateX(-50%)';
      hole.appendChild(el);
      setTimeout(() => el.remove(), 650);
    }

    holes.forEach((hole, idx) => {
      hole.addEventListener('pointerdown', (ev) => {
        if (!running || !holeState[idx]) return;
        const st = holeState[idx];
        hideHole(idx);

        if (st.isGood) {
          hitElves++;
          score = Math.max(0, score - 15);
          GameAudio.buzz();
          vibrate(60);
          floatText(hole, '-15 😱', '#C81E35');
          speech.textContent = `อ๊าก!! ไปตบ "${st.char.name}" ทำไม! เค้าเอาโบนัสมาให้! 😱`;
          stage.classList.remove('shake-anim');
          void stage.offsetWidth;
          stage.classList.add('shake-anim');
        } else {
          score += 10;
          GameAudio.bonk();
          vibrate(15);
          floatText(hole, '+10 💥', '#138A7E');
          speech.textContent = `ตบ "${st.item.label}" กระเด็นไปเลย! ไปให้พ้นปี 2026! 💥`;
          if (ev.clientX) FestiveFX.burstAt(ev.clientX, ev.clientY, 8);
        }
        scoreEl.textContent = score;
      });
    });

    function finishWhack() {
      running = false;
      clearAllTimers();
      for (let i = 0; i < 9; i++) hideHole(i);
      GameAudio.fanfare();
      FestiveFX.burstCenter(60);

      const finalScore = score;
      const cheerElf = preferredChar || GameData.pickRandomCharacter();
      let rank = '😂 ผู้รอดชีวิตแบบฉิวเฉียด (เน้นพักผ่อน)';
      let extra = `${cheerElf.name} ส่งกำลังใจให้! ปี 2027 จะใจดีกับคุณแน่นอน!`;
      if (finalScore >= 110) {
        rank = '🏆 เทพเจ้าปัดรังควานปี 2027!';
        extra = `ทำได้ถึง ${finalScore} แต้ม! ${cheerElf.name} ขอยกนิ้วให้ ปีนี้ปังแน่นอน!`;
      } else if (finalScore >= 60) {
        rank = '🔥 สายสตรองตัวตึงปี 2027!';
        extra = `กวาดความซวยไปได้ ${finalScore} แต้ม! ${hitElves > 0 ? `(แอบเผลอตบเพื่อนไป ${hitElves} ที 😂)` : 'มือแม่นมาก ไม่โดนเพื่อนเลย!'}`;
      }

      speech.innerHTML = `⏰ หมดเวลา! ได้ <strong>${finalScore} คะแนน</strong><br/>${rank}`;
      const finishBtn = startBtn.cloneNode(true);
      finishBtn.hidden = false;
      finishBtn.className = 'btn btn-gold btn-lg';
      finishBtn.textContent = '🎉 เปิดการ์ดอวยพรปีใหม่ 2027!';
      startBtn.replaceWith(finishBtn);
      finishBtn.addEventListener('click', () => {
        onComplete({
          icon: '💥',
          featuredChar: cheerElf,
          resultTag: `${rank} (${finalScore} แต้ม)`,
          extra,
        });
      });
    }

    startBtn.addEventListener('click', () => {
      if (running) return;
      GameAudio.unlock();
      GameAudio.pop();
      running = true;
      score = 0;
      hitElves = 0;
      timeLeft = 15;
      scoreEl.textContent = '0';
      timeEl.textContent = '15';
      startBtn.hidden = true;
      speech.textContent = 'ลุยเลย!! ตบความซวยให้เรียบ ระวังอย่าตบเพื่อนในทีมนะ! 💥';

      spawnOne();
      spawnTimer = setInterval(() => {
        spawnOne();
        if (Math.random() < 0.45) spawnOne();
      }, 540);

      clockTimer = setInterval(() => {
        timeLeft--;
        timeEl.textContent = timeLeft;
        if (timeLeft <= 0) finishWhack();
      }, 1000);
    });
  }

  /* ----------------------------------------------------------
     GAME 4: เซียมซีสายปั่น 2027 (Chaotic Fortune + Lucky Elf!)
     ---------------------------------------------------------- */
  function startFortune(stage, onComplete, preferredChar) {
    let shakePower = 0;
    let revealed = false;
    let currentFortune = null;
    let luckyElf = null;

    stage.innerHTML = `
      <div class="speech-bubble" id="fortune-speech">
        ตั้งจิตอธิษฐานถึงปี 2027... แล้ว <strong>เขย่ามือถือแรงๆ</strong> (หรือรัวกดปุ่มเขย่าด้านล่าง)! 🧧
      </div>
      <div class="siamsii-cup-wrap" id="siamsii-wrap">
        <div class="siamsii-sticks" id="siamsii-sticks">
          <div class="stick" style="transform: rotate(-12deg)"></div>
          <div class="stick" style="transform: rotate(-6deg)"></div>
          <div class="stick" style="transform: rotate(-2deg)"></div>
          <div class="stick" id="winner-stick" style="transform: rotate(2deg)"></div>
          <div class="stick" style="transform: rotate(7deg)"></div>
          <div class="stick" style="transform: rotate(13deg)"></div>
        </div>
        <div class="siamsii-cup">
          <div class="siamsii-cup-label">เซียมซี<br/>2027</div>
        </div>
      </div>
      <div id="fortune-progress-wrap" style="width:100%; display:flex; flex-direction:column; gap:10px;">
        <div class="progress-track"><div class="progress-fill" id="fortune-fill"></div></div>
        <button class="btn btn-crimson btn-lg" id="btn-shake-cup">🥢 เขย่ากระบอกเซียมซี!</button>
      </div>
      <div id="fortune-result-wrap" style="width:100%;" hidden></div>
    `;

    const speech = stage.querySelector('#fortune-speech');
    const cupWrap = stage.querySelector('#siamsii-wrap');
    const winnerStick = stage.querySelector('#winner-stick');
    const fill = stage.querySelector('#fortune-fill');
    const btnShake = stage.querySelector('#btn-shake-cup');
    const progressWrap = stage.querySelector('#fortune-progress-wrap');
    const resultWrap = stage.querySelector('#fortune-result-wrap');

    let stopShakeTimeout = null;

    function triggerShake(amount = 20) {
      if (revealed) return;
      GameAudio.unlock();
      GameAudio.rattle();
      vibrate(20);
      shakePower = Math.min(100, shakePower + amount);
      fill.style.width = `${shakePower}%`;

      cupWrap.classList.add('shaking');
      if (stopShakeTimeout) clearTimeout(stopShakeTimeout);
      stopShakeTimeout = setTimeout(() => cupWrap.classList.remove('shaking'), 260);

      if (shakePower < 50) {
        speech.textContent = 'เขย่าอีกๆ! ไม้ติ้วกำลังจะหลุดแล้ว ก๊อกๆ แก๊กๆ 🥢';
      } else if (shakePower < 100) {
        speech.textContent = 'ใกล้หลุดแล้ว! ขอใบปังๆ เพี้ยง!! ✨';
      } else {
        revealFortune();
      }
    }

    function revealFortune() {
      revealed = true;
      cupWrap.classList.remove('shaking');
      winnerStick.classList.add('winner');
      GameAudio.fanfare();
      FestiveFX.burstCenter(65);

      const list = GameData.FORTUNES;
      currentFortune = list[Math.floor(Math.random() * list.length)];
      luckyElf = preferredChar || GameData.pickRandomCharacter();

      speech.textContent = `🎊 ติ้วหลุดออกมาแล้ว! คุณได้ "${currentFortune.num}"`;
      progressWrap.hidden = true;
      resultWrap.hidden = false;
      resultWrap.innerHTML = `
        <div class="fortune-paper">
          <div class="fortune-num">🧧 เซียมซีปี 2027 • ${currentFortune.num}</div>
          <h3 class="fortune-title">${currentFortune.title}</h3>
          <p class="fortune-text">${currentFortune.text}</p>
          <div class="fortune-elf-row">
            <img src="${luckyElf.img}" alt="${luckyElf.name}" />
            <div class="fortune-elf-info">
              <span>🍀 เอลฟ์นำโชคปี 2027 ของคุณ</span>
              <strong>${luckyElf.name}</strong>
              <span>อยู่ใกล้คนนี้ไว้ ดวงเฮงขึ้น 200% (แถมมีลุ้นได้กินของอร่อย!)</span>
            </div>
          </div>
          <div class="fortune-stats">
            <div><strong>💰 การเงิน:</strong> ${currentFortune.money}</div>
            <div><strong>💖 ความรัก:</strong> ${currentFortune.love}</div>
            <div><strong>🎨 สีมงคล:</strong> ${currentFortune.luckyColor}</div>
            <div><strong>🍀 ไอเทมนำโชค:</strong> ${currentFortune.luckyItem}</div>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <button class="btn btn-gold btn-lg" id="btn-fortune-card">💌 เปิดการ์ดอวยพรจากคนให้</button>
            <div class="finale-actions-row">
              <button class="btn btn-sm btn-outline" id="btn-save-fortune">📸 เซฟใบเซียมซี</button>
              <button class="btn btn-sm btn-outline" id="btn-reshake">🔄 เขย่าใหม่อีกใบ</button>
            </div>
          </div>
        </div>
      `;

      resultWrap.querySelector('#btn-fortune-card').addEventListener('click', () => {
        onComplete({
          icon: '🧧',
          featuredChar: luckyElf,
          resultTag: `เซียมซี ${currentFortune.num}: ${currentFortune.title}`,
          extra: `🍀 เอลฟ์นำโชคปี 2027: ${luckyElf.name} • สีมงคล: ${currentFortune.luckyColor}`,
        });
      });

      resultWrap.querySelector('#btn-save-fortune').addEventListener('click', () => {
        exportFortuneImage(currentFortune, luckyElf);
      });

      resultWrap.querySelector('#btn-reshake').addEventListener('click', () => {
        revealed = false;
        shakePower = 0;
        preferredChar = null;
        fill.style.width = '0%';
        winnerStick.classList.remove('winner');
        progressWrap.hidden = false;
        resultWrap.hidden = true;
        speech.textContent = 'เขย่าใหม่อีกรอบ! เผื่อใบหน้าจะรวยกว่าเดิม 😂';
      });
    }

    btnShake.addEventListener('click', () => {
      if (
        typeof DeviceMotionEvent !== 'undefined' &&
        typeof DeviceMotionEvent.requestPermission === 'function'
      ) {
        DeviceMotionEvent.requestPermission().catch(() => {});
      }
      triggerShake(22);
    });
    cupWrap.addEventListener('click', () => triggerShake(22));

    let lastMotion = 0;
    const onMotion = (e) => {
      if (revealed) return;
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const mag = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
      const now = Date.now();
      if (mag > 25 && now - lastMotion > 180) {
        lastMotion = now;
        triggerShake(20);
      }
    };
    window.addEventListener('devicemotion', onMotion);
    registerCleanup(() => {
      window.removeEventListener('devicemotion', onMotion);
      if (stopShakeTimeout) clearTimeout(stopShakeTimeout);
    });
  }

  async function exportFortuneImage(fortune, elf) {
    const c = document.createElement('canvas');
    c.width = 720;
    c.height = 1080;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 720, 1080);
    grad.addColorStop(0, '#9E1228');
    grad.addColorStop(1, '#5D0817');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 720, 1080);

    ctx.fillStyle = '#FFFDF5';
    roundRect(ctx, 48, 56, 624, 968, 34);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#F5B82E';
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.strokeStyle = '#C81E35';
    roundRect(ctx, 66, 74, 588, 932, 24);
    ctx.stroke();

    ctx.fillStyle = '#C81E35';
    roundRect(ctx, 180, 102, 360, 50, 25);
    ctx.fill();
    ctx.fillStyle = '#FFE28A';
    ctx.font = '700 24px Prompt, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🧧 เซียมซีปี 2027 • ${fortune.num}`, 360, 135);

    ctx.fillStyle = '#931125';
    ctx.font = '800 34px Kanit, Prompt, sans-serif';
    wrapCanvasText(ctx, fortune.title, 360, 212, 520, 44);

    ctx.fillStyle = '#241828';
    ctx.font = '500 25px Prompt, sans-serif';
    wrapCanvasText(ctx, fortune.text, 360, 308, 520, 38);

    // Lucky Elf box
    if (elf) {
      ctx.fillStyle = '#FFF3D4';
      roundRect(ctx, 96, 520, 528, 152, 20);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#F5B82E';
      ctx.stroke();

      const elfImg = await loadImageSafe(elf.img);
      if (elfImg) {
        drawContainedImg(ctx, elfImg, 174, 596, 120, 134);
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = '#6E5C72';
      ctx.font = '600 20px Prompt, sans-serif';
      ctx.fillText('🍀 เอลฟ์นำโชคประจำปี 2027', 250, 566);
      ctx.fillStyle = '#C81E35';
      ctx.font = '800 32px Kanit, Prompt, sans-serif';
      ctx.fillText(elf.name, 250, 610);
      ctx.fillStyle = '#241828';
      ctx.font = '500 19px Prompt, sans-serif';
      ctx.fillText('อยู่ใกล้คนนี้ไว้ ดวงเฮงขึ้น 200%!', 250, 646);
    }

    ctx.fillStyle = '#FFF4DF';
    roundRect(ctx, 96, 696, 528, 210, 20);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#241828';
    ctx.font = '700 24px Prompt, sans-serif';
    ctx.fillText(`💰 การเงิน:  ${fortune.money}`, 130, 750);
    ctx.fillText(`💖 ความรัก:  ${fortune.love}`, 130, 797);
    ctx.fillText(`🎨 สีมงคล:  ${fortune.luckyColor}`, 130, 844);
    ctx.fillText(`🍀 ไอเทมนำโชค:  ${fortune.luckyItem}`, 130, 889);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#931125';
    ctx.font = '700 22px Prompt, sans-serif';
    ctx.fillText('🎆 HAPPY NEW YEAR 2027 🎆', 360, 965);

    const a = document.createElement('a');
    a.download = `siamsii-2027-${fortune.num.replace(/\s+/g, '')}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
    if (window.showToast) window.showToast('📸 บันทึกรูปใบเซียมซีเรียบร้อย!');
  }

  /* ----------------------------------------------------------
     GAME 5: หวยขูดลุ้นพรปีใหม่ (2-Layer Troll Scratch Card + Elves!)
     ---------------------------------------------------------- */
  function startScratch(stage, onComplete, preferredChar) {
    let layer = 1;
    let layerDone = false;
    const luckyNum = String(Math.floor(100000 + Math.random() * 900000));
    const luckyElf = preferredChar || GameData.pickRandomCharacter();
    const trollElf = GameData.pickRandomCharacter([luckyElf.id]);

    stage.innerHTML = `
      <div class="speech-bubble" id="scratch-speech">
        เอานิ้วถูขูดแผ่นทองด้านล่าง เพื่อลุ้นเลขเด็ดและพรปีใหม่ 2027! 🎟️
      </div>
      <div class="scratch-shell">
        <div class="scratch-top-strip">
          <span>🎟️ สลากพรปีใหม่ 2027</span>
          <span id="scratch-layer-tag">ชั้นที่ 1</span>
        </div>
        <div class="scratch-box" id="scratch-box">
          <div class="scratch-under" id="scratch-under"></div>
          <canvas id="scratch-canvas"></canvas>
        </div>
      </div>
      <div id="scratch-actions" style="width:100%; display:flex; flex-direction:column; gap:8px;"></div>
    `;

    const speech = stage.querySelector('#scratch-speech');
    const layerTag = stage.querySelector('#scratch-layer-tag');
    const under = stage.querySelector('#scratch-under');
    const canvas = stage.querySelector('#scratch-canvas');
    const actions = stage.querySelector('#scratch-actions');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    function setupLayer(num) {
      layer = num;
      layerDone = false;
      actions.innerHTML = '';

      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = Math.max(260, Math.floor(rect.width));
      canvas.height = Math.max(185, Math.floor(rect.height));

      if (num === 1) {
        layerTag.textContent = 'แผ่นฟอยล์ทอง ✨';
        under.innerHTML = `
          <div class="scratch-elf-row">
            <div class="scratch-elf-col">
              <img src="${trollElf.img}" alt="${trollElf.name}" />
              <div class="char-name-badge">${trollElf.name}</div>
            </div>
            <div style="text-align:left;">
              <div style="font-family:Kanit,sans-serif; font-size:1.15rem; font-weight:800; color:#C81E35; line-height:1.2;">
                เดี๋ยว!! นั่นแค่ฟิล์มกันรอย! 😜
              </div>
              <div style="font-size:0.84rem; color:#6E5C72; margin-top:4px;">
                โดน ${trollElf.name} แกงแล้วจ้า~ ของจริงอยู่ชั้นต่อไป!
              </div>
            </div>
          </div>
        `;
        drawFoil('#E6A817', '#FFE07D', '✨ ถูขูดตรงนี้! ลุ้นพรปี 2027');
      } else {
        layerTag.textContent = 'แผ่นเงินโฮโลแกรม (ของจริง!)';
        under.innerHTML = `
          <div class="scratch-elf-row">
            <div class="scratch-elf-col">
              <img src="${luckyElf.img}" alt="${luckyElf.name}" />
              <div class="char-name-badge">${luckyElf.name}</div>
            </div>
            <div style="text-align:center; flex:1;">
              <div style="font-size:0.78rem; font-weight:700; color:#C81E35;">🎊 เลขเด็ดจาก ${luckyElf.name} 🎊</div>
              <div class="lucky-digits" style="font-size:1.55rem; letter-spacing:3px; padding:3px 8px;">${luckyNum}</div>
              <div style="font-size:0.75rem; color:#4B3178; font-weight:600;">
                งวดแรกปี 2027 ซื้อเบาๆ พอขำๆ นะ 😂
              </div>
            </div>
          </div>
        `;
        drawFoil('#8D99AE', '#EDF2F4', '✨ รอบนี้ของจริง! ขูดแรงๆ เลย');
      }
    }

    function drawFoil(c1, c2, label) {
      ctx.globalCompositeOperation = 'source-over';
      const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      g.addColorStop(0, c1);
      g.addColorStop(0.5, c2);
      g.addColorStop(1, c1);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      for (let i = -canvas.height; i < canvas.width; i += 34) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 14, 0);
        ctx.lineTo(i + 14 + canvas.height, canvas.height);
        ctx.lineTo(i + canvas.height, canvas.height);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = '#3B2300';
      ctx.font = '700 18px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, canvas.width / 2, canvas.height / 2);
    }

    let drawing = false;
    let lastSound = 0;
    let moveCount = 0;

    function scratchAt(clientX, clientY) {
      if (layerDone) return;
      const r = canvas.getBoundingClientRect();
      const x = ((clientX - r.left) / r.width) * canvas.width;
      const y = ((clientY - r.top) / r.height) * canvas.height;

      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 24, 0, Math.PI * 2);
      ctx.fill();

      const now = Date.now();
      if (now - lastSound > 90) {
        lastSound = now;
        GameAudio.scratch();
      }

      moveCount++;
      if (moveCount % 10 === 0) checkProgress();
    }

    function checkProgress() {
      if (layerDone) return;
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      let total = 0;
      for (let i = 3; i < img.length; i += 32) {
        total++;
        if (img[i] < 128) cleared++;
      }
      const pct = cleared / Math.max(1, total);

      if (layer === 1 && pct > 0.38) {
        layerDone = true;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        GameAudio.boing();
        vibrate(40);
        speech.textContent = `แฮ่! โดน ${trollElf.name} แกล้งให้ขูดฟิล์มกันรอยเฉย 😂 กดปุ่มไปขูดชั้นจริง!`;
        actions.innerHTML = `<button class="btn btn-crimson btn-lg" id="btn-layer-2">✨ ลอกฟิล์มทิ้ง! ไปขูดชั้นจริง</button>`;
        actions.querySelector('#btn-layer-2').addEventListener('click', () => {
          GameAudio.pop();
          speech.textContent = 'รอบนี้ของจริงแล้ว! ถูแรงๆ กล้ามนิ้วจะได้ขึ้น 💪';
          setupLayer(2);
        });
      } else if (layer === 2 && pct > 0.42) {
        layerDone = true;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        GameAudio.fanfare();
        FestiveFX.burstCenter(70);
        speech.textContent = `🎉 เย้! ${luckyElf.name} ให้เลขนำโชค ${luckyNum} ประเดิมปี 2027!`;
        actions.innerHTML = `<button class="btn btn-gold btn-lg" id="btn-scratch-done">💌 เปิดการ์ดอวยพรพร้อมเลขเด็ด!</button>`;
        actions.querySelector('#btn-scratch-done').addEventListener('click', () => {
          onComplete({
            icon: '🎟️',
            featuredChar: luckyElf,
            resultTag: `🎟️ เลขนำโชคปี 2027: ${luckyNum}`,
            extra: `${luckyElf.name} การันตีความเฮง! ปี 2027 รวยๆ รับทรัพย์จุกๆ แน่นอน!`,
          });
        });
      }
    }

    canvas.addEventListener('pointerdown', (e) => {
      GameAudio.unlock();
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      scratchAt(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      scratchAt(e.clientX, e.clientY);
    });
    const stopDraw = () => {
      if (drawing) {
        drawing = false;
        checkProgress();
      }
    };
    canvas.addEventListener('pointerup', stopDraw);
    canvas.addEventListener('pointercancel', stopDraw);

    setupLayer(1);
  }

  /* Shared Canvas Helpers */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapCanvasText(ctx, text, cx, y, maxWidth, lineHeight) {
    const chars = Array.from(text);
    let line = '';
    let currY = y;
    for (let i = 0; i < chars.length; i++) {
      const test = line + chars[i];
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        ctx.fillText(line, cx, currY);
        line = chars[i];
        currY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, cx, currY);
    return currY;
  }

  return {
    cleanup,
    roundRect,
    wrapCanvasText,
    loadImageSafe,
    drawContainedImg,
    launch(gameId, stage, onComplete, preferredChar) {
      cleanup();
      switch (gameId) {
        case 'box':
          return startBox(stage, onComplete, preferredChar);
        case 'wheel':
          return startWheel(stage, onComplete, preferredChar);
        case 'whack':
          return startWhack(stage, onComplete, preferredChar);
        case 'fortune':
          return startFortune(stage, onComplete, preferredChar);
        case 'scratch':
          return startScratch(stage, onComplete, preferredChar);
        default:
          return startBox(stage, onComplete, preferredChar);
      }
    },
  };
})();
