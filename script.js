/* ────────────────────────────────────────────
   D·Ho · Tilt Card
   - data-tilt の各カードを、触れた側（カーソル・指・← →）へ ease 補間で傾ける
   - ホログラムと光帯は、ここで書く --tilt-x / --tilt-y / --tilt-on を見て CSS 側で流れる
   ──────────────────────────────────────────── */

(() => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  function initTilt(card) {
    const inner = card.querySelector('.tc-inner') || card;   // ボタンなど、.tc-inner が無ければそのものを傾ける

    const MAX      = clampFloat(card.dataset.tiltMax, 14, 0, 40);
    const PERSPECT = clampFloat(card.dataset.tiltPerspective, 900, 200, 3000);
    const SCALE    = clampFloat(card.dataset.tiltScale, 1.04, 1, 1.2);
    const EASE     = clampFloat(card.dataset.tiltEase, 0.14, 0.04, 0.5);

    // [横, 縦, 触れている度合い]。横と縦は -1..1 で、右と下がプラス
    let target = [0, 0, 0], mid = target, cur = target;
    let raf = 0, last = 0;
    let queue = [];
    let box = null, since = 0;

    function aim(...pose) {
      target = still.matches ? [0, 0, 0] : pose;
      if (!raf) raf = requestAnimationFrame(tick);
    }

    function tick(now) {
      // 2 段でならして、触れた瞬間と離した瞬間の急な動き出しを避ける。係数は時間から出し、120Hz でも速さを変えない
      const k = 1 - (1 - EASE) ** ((last ? Math.min(now - last, 50) : 16) / 10);
      last = now;
      mid = mid.map((v, i) => v + (target[i] - v) * k);
      cur = cur.map((v, i) => v + (mid[i] - v) * k);

      if (target.some((v, i) => Math.abs(v - mid[i]) > 0.001 || Math.abs(v - cur[i]) > 0.001)) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = last = 0;   // 触れたままでも、値が落ち着いたら描くのを止める
        mid = cur = target;
      }
      draw(...cur);
    }

    function draw(x, y, on) {
      const rest = !x && !y && !on;
      card.classList.toggle('is-tilting', !rest);
      card.style.setProperty('--tilt-x', x.toFixed(3));
      card.style.setProperty('--tilt-y', y.toFixed(3));
      card.style.setProperty('--tilt-on', on.toFixed(3));
      inner.style.transform = rest ? '' :
        `perspective(${PERSPECT}px) ` +
        `rotateX(${(-y * MAX).toFixed(2)}deg) ` +
        `rotateY(${(x * MAX).toFixed(2)}deg) ` +
        `scale(${(1 + on * (SCALE - 1)).toFixed(4)})`;
    }

    // [何ミリ秒後, 横, 縦, 触れている度合い] を並べて予約する。前の予約は捨てる
    function plan(...steps) {
      queue.forEach(clearTimeout);
      queue = steps.map(([ms, ...pose]) => setTimeout(aim, ms, ...pose));
    }

    // 左 → 右 → 元の向き。初めて画面に入ったとき・軽く押したとき・キーで選んだとき
    function sway() {
      if (!box) plan([0, -0.6, -0.25, 1], [420, 0.7, 0.25, 1], [900, 0, 0, 0]);
    }

    function point(e) {
      if (!box) {
        const r = card.getBoundingClientRect();
        // 触れた瞬間に 1 度だけ測る。途中で頁が流れてもずれないよう、頁の座標で持つ
        box = { left: r.left + scrollX, top: r.top + scrollY, width: r.width, height: r.height };
        since = e.timeStamp;
      }
      plan();
      aim(toUnit((e.pageX - box.left) / box.width), toUnit((e.pageY - box.top) / box.height), 1);
    }

    function release(e) {
      const held = e.timeStamp - since;
      box = null;
      if (e.pointerType === 'touch' && held < 240) sway();   // 指で軽く押したら、1 度揺らして見せる
      else plan([Math.max(0, 240 - held), 0, 0, 0]);         // カーソルの素通りや短いキー操作でも、傾きが見えてから戻す
    }

    // カーソルも指も同じ道を通る。指は、離したときと縦に流し始めたときに pointerleave が来る
    card.addEventListener('pointerenter', point);
    card.addEventListener('pointermove', point);
    card.addEventListener('pointercancel', () => { since = 0; });
    card.addEventListener('pointerleave', release);

    card.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) sway(); });
    card.addEventListener('focusout', release);
    card.addEventListener('keydown', (e) => {
      const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (side) {
        if (!e.repeat) since = e.timeStamp;
        plan([0, side, 0, 1]);
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (e.key === ' ' && e.target === card && inner !== card) e.preventDefault();   // カードを選んでいるときの Space で頁を送らない
        sway();
      }
    });
    card.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') release(e);
    });

    return sway;
  }

  // 0..1 を -1..1 に。指はカードの外まで滑ることがあるので、端で止める
  function toUnit(ratio) {
    return Math.max(-1, Math.min(1, ratio * 2 - 1));
  }

  function clampFloat(raw, fb, min, max) {
    const n = parseFloat(raw);
    if (Number.isNaN(n)) return fb;
    return Math.max(min, Math.min(max, n));
  }

  function boot() {
    const sways = new Map();
    document.querySelectorAll('[data-tilt]').forEach((card) => sways.set(card, initTilt(card)));

    // 初めて画面に入ったカードは、並び順に 1 度だけ自分で傾いて見せる
    const firstView = new IntersectionObserver((entries) => {
      entries.filter((en) => en.isIntersecting).forEach((en, i) => {
        firstView.unobserve(en.target);
        setTimeout(sways.get(en.target), 200 + i * 140);
      });
    }, { rootMargin: '0px 0px -30% 0px' });
    sways.forEach((_, card) => firstView.observe(card));

    // ロゴの輪は、画面の外にいる間は回さない
    const marks = new IntersectionObserver((entries) => {
      entries.forEach((en) => en.target.classList.toggle('is-out', !en.isIntersecting));
    });
    document.querySelectorAll('.hl-mark').forEach((mark) => marks.observe(mark));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
