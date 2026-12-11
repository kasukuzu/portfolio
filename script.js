(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const revealElements = document.querySelectorAll('[data-reveal]');

  function updateMotion() {
    root.classList.toggle('motion-reduced', reducedMotion.matches);
    if (reducedMotion.matches) revealElements.forEach((element) => element.classList.add('is-visible'));
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealElements.forEach((element) => {
      element.classList.add('reveal-pending');
      observer.observe(element);
    });
  }

  reducedMotion.addEventListener('change', updateMotion);
  updateMotion();

  // カーソルに吸い付くボタン
  document.querySelectorAll('.primary-button').forEach((button) => {
    const reset = () => {
      button.classList.remove('is-magnetic');
      button.style.removeProperty('--mx');
      button.style.removeProperty('--my');
    };
    button.addEventListener('pointermove', (event) => {
      if (reducedMotion.matches || !finePointer.matches) return;
      const rect = button.getBoundingClientRect();
      button.classList.add('is-magnetic');
      button.style.setProperty('--mx', `${((event.clientX - rect.left - rect.width / 2) * 0.3).toFixed(1)}px`);
      button.style.setProperty('--my', `${((event.clientY - rect.top - rect.height / 2) * 0.4).toFixed(1)}px`);
    });
    button.addEventListener('pointerleave', reset);
    button.addEventListener('pointercancel', reset);
  });

  // 喋るひよこ
  const buddy = document.getElementById('buddy');
  if (!buddy) return;
  const sprite = document.getElementById('buddy-sprite');
  const bubbleText = document.getElementById('buddy-text');
  const worksView = document.getElementById('works-view');
  const openButton = document.getElementById('open-works');
  const idleLine = '気になる作品にカーソルを合わせてね。';
  let typeTimer = 0;
  let mouthTimer = 0;
  let currentLine = '';
  let liveTimer = 0;

  function stopTalking() {
    clearTimeout(typeTimer);
    clearInterval(mouthTimer);
    sprite.classList.remove('is-open');
    buddy.classList.remove('is-typing');
  }

  // line は文字列か、その時点の文字列を返す関数。live を付けると喋り終わった後も毎秒書き換える
  function say(line, { live = false, force = false } = {}) {
    const text = typeof line === 'function' ? line() : line;
    if (!force && text === currentLine) return;
    currentLine = text;
    stopTalking();
    clearInterval(liveTimer);
    const startLive = () => {
      if (live && typeof line === 'function') {
        liveTimer = setInterval(() => { bubbleText.textContent = line(); }, 1000);
      }
    };
    if (reducedMotion.matches) {
      bubbleText.textContent = text;
      startLive();
      return;
    }
    const chars = [...text];
    let shown = 0;
    let open = false;
    bubbleText.textContent = '';
    buddy.classList.add('is-typing');
    mouthTimer = setInterval(() => {
      open = !open;
      sprite.classList.toggle('is-open', open);
    }, 130);
    const typeNext = () => {
      shown += 1;
      bubbleText.textContent = chars.slice(0, shown).join('');
      if (shown < chars.length) {
        const pause = /[。、！？!?]/.test(chars[shown - 1]) ? 220 : 55;
        typeTimer = setTimeout(typeNext, pause);
      } else {
        stopTalking();
        if (typeof line === 'function') bubbleText.textContent = line();
        startLive();
      }
    };
    typeTimer = setTimeout(typeNext, 250);
  }

  // ひよこをクリックしたときのセリフ
  const jstFormat = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  function jstNow() {
    const part = Object.fromEntries(jstFormat.formatToParts(new Date()).map((p) => [p.type, p.value]));
    return `${part.year}-${part.month}-${part.day} ${part.hour}:${part.minute}:${part.second} JSTです`;
  }

  const cities = [
    ['札幌', 43.06, 141.35], ['青森', 40.82, 140.74], ['盛岡', 39.70, 141.15], ['仙台', 38.27, 140.87],
    ['秋田', 39.72, 140.10], ['山形', 38.24, 140.36], ['福島', 37.75, 140.47], ['水戸', 36.34, 140.45],
    ['宇都宮', 36.57, 139.88], ['前橋', 36.39, 139.06], ['さいたま', 35.86, 139.65], ['千葉', 35.61, 140.12],
    ['東京', 35.69, 139.69], ['横浜', 35.45, 139.64], ['新潟', 37.90, 139.02], ['富山', 36.70, 137.21],
    ['金沢', 36.59, 136.63], ['福井', 36.07, 136.22], ['甲府', 35.66, 138.57], ['長野', 36.65, 138.18],
    ['岐阜', 35.39, 136.72], ['静岡', 34.98, 138.38], ['名古屋', 35.18, 136.91], ['津', 34.73, 136.51],
    ['大津', 35.00, 135.87], ['京都', 35.02, 135.76], ['大阪', 34.69, 135.52], ['神戸', 34.69, 135.18],
    ['奈良', 34.69, 135.83], ['和歌山', 34.23, 135.17], ['鳥取', 35.50, 134.24], ['松江', 35.47, 133.05],
    ['岡山', 34.66, 133.93], ['広島', 34.40, 132.46], ['山口', 34.19, 131.47], ['徳島', 34.07, 134.56],
    ['高松', 34.34, 134.04], ['松山', 33.84, 132.77], ['高知', 33.56, 133.53], ['福岡', 33.61, 130.42],
    ['佐賀', 33.25, 130.30], ['長崎', 32.74, 129.87], ['熊本', 32.79, 130.74], ['大分', 33.24, 131.61],
    ['宮崎', 31.91, 131.42], ['鹿児島', 31.56, 130.56], ['那覇', 26.21, 127.68]
  ];
  const weatherUrl = 'https://api.open-meteo.com/v1/forecast'
    + `?latitude=${cities.map((c) => c[1]).join(',')}`
    + `&longitude=${cities.map((c) => c[2]).join(',')}`
    + '&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FTokyo&forecast_days=1';
  let weatherCache = null;
  async function weatherLine() {
    try {
      if (!weatherCache || Date.now() - weatherCache.at > 30 * 60 * 1000) {
        const response = await fetch(weatherUrl);
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.json();
        const list = Array.isArray(data) ? data : [data];
        if (list.length !== cities.length) throw new Error('bad data');
        let hot = null;
        let cold = null;
        list.forEach((item, i) => {
          const max = Number(item.daily?.temperature_2m_max?.[0]);
          const min = Number(item.daily?.temperature_2m_min?.[0]);
          if (Number.isFinite(max) && (!hot || max > hot.temp)) hot = { name: cities[i][0], temp: max };
          if (Number.isFinite(min) && (!cold || min < cold.temp)) cold = { name: cities[i][0], temp: min };
        });
        if (!hot || !cold) throw new Error('bad data');
        weatherCache = { at: Date.now(), hot, cold };
      }
      const { hot, cold } = weatherCache;
      const deg = (t) => `${Math.round(t)}℃`;
      return `本日の最高気温は${hot.name}の${deg(hot.temp)}、最低気温は${cold.name}の${deg(cold.temp)}です`;
    } catch {
      return 'きょうの気温は、いまは調べられないみたい…';
    }
  }

  const chatter = [
    { text: 'なにみてるの？' },
    { text: 'hello!' },
    { text: 'にゃー' },
    { text: jstNow, live: true },
    { weather: true }
  ];
  let lastChat = -1;
  let chatToken = 0;
  sprite.addEventListener('click', async () => {
    if (!root.classList.contains('is-works')) return;
    let index;
    do { index = Math.floor(Math.random() * chatter.length); } while (index === lastChat);
    lastChat = index;
    const pick = chatter[index];
    const token = ++chatToken;
    if (pick.weather) {
      say('しらべてるよ…', { force: true });
      const line = await weatherLine();
      if (token === chatToken) say(line, { force: true });
      return;
    }
    say(pick.text, { live: pick.live, force: true });
  });

  function showWorks({ focus = true, move = true } = {}) {
    if (!root.classList.contains('is-works')) {
      const before = buddy.getBoundingClientRect();
      worksView.hidden = false;
      root.classList.add('is-works');
      sprite.disabled = false;
      try { sessionStorage.setItem('introSeen', '1'); } catch {}
      const after = buddy.getBoundingClientRect();
      if (move && !reducedMotion.matches && buddy.animate) {
        const dx = before.left + before.width / 2 - (after.left + after.width / 2);
        const dy = before.top + before.height / 2 - (after.top + after.height / 2);
        buddy.animate([
          { transform: `translate(${dx}px, ${dy}px)` },
          { transform: 'translate(0, 0)' }
        ], { duration: 700, easing: 'steps(14, end)' });
      }
    }
    say(idleLine);
    if (focus) document.getElementById('works-title').focus({ preventScroll: true });
  }

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let cracking = false;

  // 画面が真ん中からひび割れ、左右に分かれてから作品ページへ切り替える
  async function crackToWorks() {
    const intro = document.getElementById('intro');
    const svgNS = 'http://www.w3.org/2000/svg';
    const rows = 10;
    const points = Array.from({ length: rows + 1 }, (_, i) => {
      const edge = i === 0 || i === rows;
      return { x: 50 + (Math.random() - 0.5) * (edge ? 4 : 12), y: (i / rows) * 100 };
    });
    const toAttr = (list) => list.map((p) => `${p.x},${p.y}`).join(' ');
    const toClip = (list) => list.map((p) => `${p.x}% ${p.y}%`).join(', ');

    // 1. 中央から上下にひびが走る
    const line = document.createElementNS(svgNS, 'svg');
    line.setAttribute('class', 'crack-line');
    line.setAttribute('viewBox', '0 0 100 100');
    line.setAttribute('preserveAspectRatio', 'none');
    line.setAttribute('aria-hidden', 'true');
    const middle = Math.floor(rows / 2);
    [points.slice(0, middle + 1).reverse(), points.slice(middle)].forEach((list) => {
      const polyline = document.createElementNS(svgNS, 'polyline');
      polyline.setAttribute('points', toAttr(list));
      polyline.setAttribute('pathLength', '1');
      polyline.style.strokeDasharray = '1';
      polyline.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 380, easing: 'steps(8, end)', fill: 'forwards' });
      line.append(polyline);
    });
    document.body.append(line);
    await wait(380);
    intro.animate([
      { transform: 'translate(0, 0)' }, { transform: 'translate(-6px, 3px)' }, { transform: 'translate(5px, -2px)' },
      { transform: 'translate(-3px, -3px)' }, { transform: 'translate(0, 0)' }
    ], { duration: 220, easing: 'steps(4, end)' });
    await wait(320);

    // 2. 今の画面を左右の破片に写し取る
    const halves = ['left', 'right'].map((side) => {
      const half = document.createElement('div');
      half.className = 'crack-half';
      half.setAttribute('aria-hidden', 'true');
      half.style.clipPath = side === 'left'
        ? `polygon(0% 0%, ${toClip(points)}, 0% 100%)`
        : `polygon(${toClip(points)}, 100% 100%, 100% 0%)`;
      const copy = intro.cloneNode(true);
      copy.removeAttribute('id');
      copy.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
      half.append(copy);
      document.body.append(half);
      return { half, side };
    });
    line.remove();

    // 3. 裏で作品ページに切り替え、破片を左右にはけさせる
    showWorks({ move: false });
    buddy.style.visibility = 'hidden';
    await Promise.all(halves.map(({ half, side }) => {
      const dir = side === 'left' ? -1 : 1;
      return half.animate([
        { transform: 'translate(0, 0) rotate(0deg)' },
        { transform: `translate(${dir * 6}vw, 2vh) rotate(${dir * 1.5}deg)`, offset: 0.25 },
        { transform: `translate(${dir * 70}vw, 18vh) rotate(${dir * 8}deg)` }
      ], { duration: 800, easing: 'cubic-bezier(.55, 0, .8, .2)', fill: 'forwards' }).finished;
    }));
    halves.forEach(({ half }) => half.remove());

    // 4. ひよこが右下にぴょこっと出てくる
    buddy.style.visibility = '';
    buddy.animate([
      { transform: 'translateY(40px)', opacity: 0 },
      { transform: 'translateY(-8px)', opacity: 1, offset: 0.7 },
      { transform: 'translateY(0)', opacity: 1 }
    ], { duration: 320, easing: 'steps(5, end)' });
  }

  openButton.addEventListener('click', async () => {
    if (cracking || root.classList.contains('is-works')) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (reducedMotion.matches || !document.body.animate) {
      showWorks();
      return;
    }
    cracking = true;
    try {
      await crackToWorks();
    } finally {
      cracking = false;
      document.querySelectorAll('.crack-line, .crack-half').forEach((element) => element.remove());
      buddy.style.visibility = '';
      if (!root.classList.contains('is-works')) showWorks();
    }
  });

  document.querySelectorAll('.home-work').forEach((work) => {
    const talk = () => {
      chatToken += 1;
      say(work.dataset.say);
    };
    work.addEventListener('pointerenter', talk);
    work.addEventListener('focus', talk);
  });
  document.querySelector('.home-grid').addEventListener('pointerleave', () => say(idleLine));

  // スタート画面はタブで最初に開いたときだけ。一覧ページなどから戻ってきたときは作品ページを直接表示
  let introSeen = false;
  try { introSeen = sessionStorage.getItem('introSeen') === '1'; } catch {}
  const hasTarget = location.hash && location.hash !== '#main';
  if (hasTarget || introSeen) {
    showWorks({ focus: false, move: false });
    if (hasTarget) document.querySelector(location.hash)?.scrollIntoView();
  } else {
    currentLine = '';
    say('hello!');
  }
})();
