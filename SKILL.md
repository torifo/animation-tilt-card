---
name: anim-tilt-card
description: "3d / spatial hover / micro-interaction animation (pure HTML/CSS/JS, no deps). Use when you need a hover / micro-interaction effect with a 3D / spatial feel — e.g. ポートフォリオ／コレクション／プロダクトカタログ／ローンチ予定リスト. カーソルや指で触れた側へカードが 3D で傾き、絵の表面のホログラム反射（conic gradient）と光帯（linear gradient）が滑らかに流れる。架空のソロデザインスタジオ **Studio HALO** の作品キュレーションサイトとして組み込んだ実用デモ。"
---

# anim-tilt-card (D·Ho · 3D ティルトカード)

Pure HTML + CSS + vanilla JS, **zero dependencies**. カーソルや指で触れた側へカードが 3D で傾き、絵の表面のホログラム反射（conic gradient）と光帯（linear gradient）が滑らかに流れる。架空のソロデザインスタジオ **Studio HALO** の作品キュレーションサイトとして組み込んだ実用デモ。

## When to use / 使いどころ
- **EN:** a *hover / micro-interaction* effect with a *3D / spatial* feel.
- **JP:** 3D・空間 × ホバー／マイクロインタラクション。推奨配置: ポートフォリオ／コレクション／プロダクトカタログ／ローンチ予定リスト

## Bundled assets / 同梱アセット
This skill folder is the reference implementation — copy from these files:
- `index.html` — full working demo (open to preview)
- `style.css` — component styles
- `script.js` — the self-contained logic
- `README.md` — full human-facing doc (JP): mechanism, accessibility, constraints

## How to apply / 組み込み手順
Copy the component CSS block from `style.css` and the script from `script.js` (no build step), then follow the markup/parameters below.

### 1. 2 ファイルをコピー

`style.css` の `/* ─── COMPONENT ─── */` から `/* ─── END COMPONENT ─── */` まで（`.tilt-card` / `.tc-*` / `.v-*` / `.halo` / `.hl-*` / `.cta`）と、`script.js` の IIFE 全体を移植先へ。外部依存ゼロ。頁側に `--ink` `--paper` `--hi` などの変数があればその色を使い、無ければ添えてある値で動く。

### 2. マークアップ

```html
<article class="tilt-card" data-tilt tabindex="0" aria-labelledby="work-03">
  <div class="tc-inner">
    <div class="tc-vis" aria-hidden="true">
      <!-- 上半分のビジュアル。直下の div は背景の層として全面に敷かれる -->
      <div class="v-stamp">VOL · IV</div>       <!-- 左上の判（任意） -->
      <div class="v-mark">TIDE</div>            <!-- 中央の題 -->
      <div class="v-mark-sub">/ identity</div>  <!-- 下の添え書き（任意） -->
      <div class="tc-gloss"></div>              <!-- ホログラム -->
      <div class="tc-shine"></div>              <!-- 光帯 -->
    </div>
    <div class="tc-meta">
      <span class="tc-no">WORK · 03</span>
      <h3 class="tc-title" id="work-03">Tide <em>identity</em></h3>
      <dl class="tc-spec"> <!-- メタ情報 --> </dl>
    </div>
    <span class="tc-edition">EDITION · 03 / 24</span>
  </div>
</article>
```

カードに行き先があるときは、題の中を `<a>` にして、カードの `tabindex` は外す（リンクを選んだときに同じ動きが出る）。

## Customize / カスタマイズ
### カスタマイズ可能な属性
| データ属性 | 役割 | デフォルト | 範囲 |
|---|---|---|---|
| `data-tilt-max` | 最大傾き角（°） | `14` | 0–40 |
| `data-tilt-perspective` | 奥行き（px） | `900` | 200–3000 |
| `data-tilt-scale` | 触れている間のスケール倍率 | `1.04` | 1–1.2 |
| `data-tilt-ease` | 追従の ease 係数（大きいほどスナップ） | `0.14` | 0.04–0.5 |

### よくある調整例

```html
<!-- 控えめに傾く -->
<article class="tilt-card" data-tilt data-tilt-max="6" data-tilt-scale="1.02"></article>

<!-- 速くスナップ -->
<article class="tilt-card" data-tilt data-tilt-ease="0.32"></article>

<!-- 奥行きを強める -->
<article class="tilt-card" data-tilt data-tilt-perspective="600"></article>

<!-- ボタンなど小さな部品は、傾きを大きく・奥行きを浅く -->
<button type="button" data-tilt data-tilt-max="24" data-tilt-perspective="260">INQUIRE</button>
```

## 流用するときの決まり / Rules when reusing
- **使う所 / Where:** 絵が主役の作品・商品カード 3〜12 枚に。表・入力欄・長い文章のカードと、横に流す一覧（カルーセル）の中では使わない（横のなぞりを傾きに使うため）。 / 3–12 picture-led cards; never tables, forms, long text or a horizontal carousel, because the sideways swipe drives the tilt.
- **絵と文字 / Picture & text:** 絵の題は 1 行 14 字・2 行まで、下の題は 20 字まで。光は `.tc-vis`（絵）の中だけに敷き、本文と札には掛けない。ホログラムは `overlay` で重ねるので、真っ黒・真っ白の絵には出ない。 / Keep the picture title to two lines of 14 characters and the heading to 20. Keep the light inside `.tc-vis`, never over body text; it blends with `overlay`, so pure black or white pictures hide the hologram.
- **指とキー / Touch & keys:** 横になぞると傾いて離すと戻り、軽く押す・Tab で選ぶ・Enter・Space で 1 度揺れ、← → で左右へ傾く。`touch-action` は `pan-y pinch-zoom` のまま残す（`none` にすると縦に流せなくなる）。 / Swipe sideways to tilt; tap, Tab, Enter or Space to sway once; ← → to lean; keep `touch-action: pan-y pinch-zoom` so the page still scrolls.
- **動きを減らす設定 / Reduced motion:** 傾けず、光の帯を載せた静止したカードを見せる。傾けないと読めない情報を作らない。 / Show a still card with the light band resting on it; never hide information behind the tilt.
- **軽さ / Keep it light:** 毎回書き換えるのは `transform`・`translate`・`opacity` だけにする。値が落ち着くと描画が止まる作りと、画面の外で輪を止める `.is-out` を残す。 / Animate only `transform`, `translate` and `opacity`; keep the loop that stops once settled and the off-screen `.is-out` pause.
- **やらない / Don't:** `.tc-inner` に `transition: transform` を付けない（補間が二重になって遅れる）。行き先の無いカードに `cursor: pointer` を付けない。 / Don't add `transition: transform` to `.tc-inner` (it smooths twice and lags), or `cursor: pointer` to a card that goes nowhere.

---
> Full mechanism, accessibility and known constraints: see **`README.md`** / 詳細・機構・アクセシビリティは README.md 参照。
