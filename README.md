<h1 align="center">
  <a href="https://suzu28.github.io/pixel-studio/"><img src="docs/banner.gif" width="100%" alt="Pixel Studio"></a>
</h1>

<p align="center">
  <strong>ドット絵を描いて、動かして、透過GIFに。</strong><br>
  AIが描いた絵も、1コマずつ手直しできます。
</p>

<p align="center">
  <strong><a href="https://suzu28.github.io/pixel-studio/">▶ ブラウザで開く</a></strong>　·
  <a href="https://github.com/suzu28/pixel-studio/archive/refs/heads/main.zip">ZIPを入手</a>　·
  <a href="docs/guide.md">使い方</a>
</p>

## 宇宙ねこの色を変えてみる

<p align="center">
  <img src="docs/cat.gif" width="24%" alt="ふわふわ浮かぶ宇宙ねこ">　　<img src="docs/potion.gif" width="21%" alt="泡がのぼる星のポーション">　　<img src="docs/camp.gif" width="21%" alt="火の粉が舞う小さなたき火">
</p>

[Pixel Studio](https://suzu28.github.io/pixel-studio/) はブラウザで使えるドット絵エディタです。インストールや登録は不要です。上の3つの作例は、どれもライブラリから編集できます。

1. ライブラリで **宇宙ねこ → … → 複製** を選びます。コピーが開きます。
2. **スポイト** で左になびくマフラーの青緑を拾い、パレット下の `#16B5B2` を `#FF6589` に変えて <kbd>Enter</kbd>。同じ色を使う部分が全8コマでピンクに変わります。
3. <kbd>Space</kbd> で動きを確認し、**書き出し → GIF アニメーション** を選びます。64 × 64 px の絵なら、8倍で 512 × 512 px のGIFになります。

あとで描き直すなら、**保存** で作品JSONも残しておきましょう。全サイズのコマ、レイヤー、パレットをまとめて開けます。

<details>
<summary>編集画面を見る</summary>

![左に描画ツール、中央にキャンバスとタイムライン、右にプレビュー・パレット・レイヤーが並ぶ編集画面](docs/studio.png)

</details>

## AIと一緒に描く

[ZIP](https://github.com/suzu28/pixel-studio/archive/refs/heads/main.zip) を展開し、Codexなど、ファイル編集とコマンド実行ができるAIアプリでフォルダを開きます。必要なのは **Node.js 20以上**。Pixel Studio用の追加パッケージやAPIキーは不要です。

AIアプリのチャットに、こんなふうに頼んでみてください。

```text
AGENTS.md に沿って、月明かりの下で
本を読む子ぎつねを描いて。
48×48px、12色、背景は透明。
ページをめくると耳がぴくっと動く
8コマのループにして。
本と耳は別レイヤーで描いて。
編集用HTML・JSONと8倍のGIFを見せて。
```

完成した `editor.html` を開くと、その場で手直しできます。たとえば目を描き直したら、保存したJSONをAIに渡して「目はこのまま、耳の動きだけ1コマ遅らせて」と続けられます。

[AIと同じファイルを編集する](docs/cli.md#ライブ連携) ・ [コマンド一覧](docs/cli.md) ・ [AI向けの制作手順](AGENTS.md)

## こんなときは

| やりたいこと | 操作 |
| --- | --- |
| 1枚の絵を動かす | **動きをつける** で浮遊・ジャンプ・呼吸・風揺れを選べます。 |
| 歩く動きを手描きする | **コマを複製** して **残像** をオン。前のポーズを透かして描けます。 |
| 同じ配色でシリーズを作る | パレットのブックマークから色を登録。別の作品でも名前で呼び出せます。 |
| 複数のサイズで描く | **新規 → おまかせ** で32・64・128pxを用意し、別々に編集できます。 |
| ゲームで使う | **書き出し** で全コマを横一列に並べたスプライトシートをPNGで保存できます。 |

オフラインでも、展開したフォルダの `PixelStudio.html` を開くだけで描けます。ブラウザ版とオフライン版の間では、作品JSONをドラッグ＆ドロップして続きを描けます。

---

冒頭のバナーもPixel Studioで作りました。[256 × 64 px・8コマのバナーを作る](docs/cli.md#バナーを作る)

[作例のコード](examples/) ・ [MIT License](LICENSE) © 2026 suzu28
