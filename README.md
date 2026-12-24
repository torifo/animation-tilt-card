# D·Ho · 3D ティルトカード

> カーソルや指で触れた側へカードが 3D で傾き、絵の表面のホログラム反射（conic gradient）と光帯（linear gradient）が滑らかに流れる。架空のソロデザインスタジオ **Studio HALO** の作品キュレーションサイトとして組み込んだ実用デモ。

**Live demo**: https://torifo.github.io/animation-tilt-card/

![動きの見本](./preview.gif)

## 概要

| 項目 | 内容 |
|---|---|
| ジャンル | D · 3D / 空間 |
| 用途 | Ho · ホバー |
| 主な参考 | vanilla-tilt, Tobias Reich |
| 依存 | なし（Pure HTML + CSS + Vanilla JS） |
| 推奨配置 | ポートフォリオ／コレクション／プロダクトカタログ／ローンチ予定リスト |


## スキルとして導入 / Install as a skill

このリポジトリは Claude Code / Codex CLI 共通の **`SKILL.md`**（オープン標準）を同梱しており、AI エージェントのスキルとして使えます。リポジトリ自体をスキルディレクトリへリンクするだけです。

This repo ships a cross-agent **`SKILL.md`** (open standard) usable by both Claude Code and Codex CLI. Just link the repo into the agent's skills directory.

```bash
# Claude Code
ln -s "$(pwd)" ~/.claude/skills/anim-tilt-card
# Codex CLI
ln -s "$(pwd)" ~/.codex/skills/anim-tilt-card
```

エージェントを再起動すると `description` に基づき自動でマッチします（スキル名: `anim-tilt-card`）。
Restart the agent; it is matched automatically by the skill's `description` (skill name: `anim-tilt-card`).

## 仕組み

各 `[data-tilt]` の上で Pointer Events を拾い、カード中心からのずれ (-1..1) を目標値にする。カーソルも指も同じ処理を通る。`touch-action: pan-y pinch-zoom` で受け取るのは横のなぞりだけなので、縦に流し始めると `pointercancel` が来て元の向きへ戻る。カードの位置を測るのは触れた瞬間の 1 度だけ。

目標値へは `requestAnimationFrame` の中で ease 補間を 2 段重ねて近づける（動き出しと止まり際がなめらかになる）。係数は経過時間から出すので、120Hz の画面でも速さは変わらない。値が落ち着いたら、触れたままでも描くのを止める。

`.tc-inner` の `transform`（`rotateX` / `rotateY` / `scale`）のほかに、カードへ 3 つの値を書き出す：

- **`--tilt-x` / `--tilt-y`** — 横と縦の傾き（-1..1、右と下がプラス）
- **`--tilt-on`** — 触れている度合い（0..1）

絵の表面の 2 つの層は、この値を見て CSS だけで動く：

- **`.tc-gloss`** — `conic-gradient` で 6 色のホログラム。芯が触れた所へ付いてくる。`mix-blend-mode: overlay`
- **`.tc-shine`** — 細い `linear-gradient` の光帯。傾きと逆の方向へ流して「光源が固定されている」感を出す。置いてあるときも右端に薄く残る

どちらも絵の倍の大きさに敷いて `translate` で動かすだけなので、描き直しが起きない。

初めて画面に入ったとき・指で軽く押したとき・Tab で選んだとき・Enter か Space を押したときは、左 → 右 → 元の向きへ 1 度だけ揺れて見せる。完全に静止したら `transform` と `will-change` を外し、GPU 合成も終える。

## 組み込み手順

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

## カスタマイズ可能な属性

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

## アクセシビリティ

- 指では横になぞると傾き、離すと戻る。軽く押すと 1 度揺れる。縦のスクロールと、指で広げる拡大は妨げない。
- Tab でカードを選ぶと 1 度揺れ、← → で左右へ傾き、Enter・Space でもう 1 度揺れる。↑ ↓ は頁を流すために空けてある。
- `prefers-reduced-motion: reduce` 時は傾けず、光の帯を載せた静止したカードとして表示。ロゴの輪も回さない。
- JavaScript が動かないときも、文字と絵はすべて読める。
- 装飾ビジュアル要素は `aria-hidden`。本文（タイトル / dl）は通常のセマンティクス（h3 / dl）。

## 制約 / 既知の挙動

- 横のなぞりを傾きに使うので、横に流す一覧（カルーセル）の中に置くと、カードの上からは一覧を流せない。
- 光の 2 枚は `.tc-vis` の中に置く（ボタンなら `.tc-shine` だけを入れる）。絵の倍の大きさなので、置く先には `overflow: clip` が要る。
- ホログラムは `overlay` で重ねるので、真っ黒・真っ白の絵には出ない。
- `data-tilt-*` は読み込み時に 1 度だけ読む。あとから足したカードや書き換えた値は、読み込み直すまで効かない。

## 変更履歴

- **v0.2** — 指とキーボードに対応し、初めて画面に入ったときに 1 度だけ自分で揺れて見せるようにした。光の 2 枚を絵の中へ移して `translate` で流す形に変更（`data-tilt-gloss` / `data-tilt-shine` は廃止）。絵の題が切れる・EDITION の札と重なる不具合を修正。
- **v0.1** — 初版。6 作品の作風別 CSS visual、conic gradient gloss + linear shine、pointermove → ease 補間。

## ライセンス

[MIT](LICENSE) © 2026 torifo

ANIMATION DESIGN STUDY の一部として公開（コピペ自由）。
