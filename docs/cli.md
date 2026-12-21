[Pixel Studio](../README.md)　/　AI連携とコマンド　·　[エディタの使い方](guide.md)　·　[AGENTS.md](../AGENTS.md)

# AIと同じ作品を編集する

[ZIP](https://github.com/suzu28/pixel-studio/archive/refs/heads/main.zip) を展開し、`studio.cjs` があるフォルダを開いてください。以下のコマンドは **Node.js 20以上** で動きます。`npm install` は不要です。

AIへの依頼には、ファイルの編集とコマンド実行ができるAIアプリを使います。Pixel Studioの **AI 連携** から解像度を選び、依頼文をコピーしてAIのチャットに貼り付けられます。エディタがAIへ作品を自動送信することはありません。

## 作例を動かす

まずは宇宙ねこを生成します。

```sh
node studio.cjs render examples/cat.cjs --out dist/cat --scale 8
```

`dist/cat/editor.html` をブラウザで開くと、作例をすぐに編集できます。`dist/cat/preview.gif` が再生用のGIFです。

| 作例 | コード | 見どころ |
| --- | --- | --- |
| 宇宙ねこ | [cat.cjs](../examples/cat.cjs) | 部位ごとに動きのタイミングを変える |
| 星のポーション | [potion.cjs](../examples/potion.cjs) | 瓶を固定して液面と泡だけを動かす |
| 小さなたき火 | [camp.cjs](../examples/camp.cjs) | 炎の輪郭をコマごとに描き分ける |

## ライブ連携

AIと手描きの修正を交互に試すには、同じ作品JSONを開いたままにします。先ほどの宇宙ねこを使う場合は、次のコマンドで起動します。

```sh
node studio.cjs serve dist/cat/art.json
```

1. ターミナルに表示されたURLを開きます。標準では `http://127.0.0.1:4173/?studio` です。
2. 手描きで直したら **AI 連携 → 手描きの変更をファイルに反映** を押します。これでAIから変更が見えるようになります。
3. AIに次のように依頼します。

   > dist/cat/art.json を読み直して。64px版の「きらめき」レイヤーだけに、小さな流れ星を追加して。手描きした部分と他のサイズはそのまま残し、同じJSONに反映して。

4. AIがJSONを更新すると、約1.6秒ごとに変更を確認して画面に反映します。終了するときはターミナルで <kbd>Ctrl</kbd> + <kbd>C</kbd> を押します。

**手描きとAIの変更が重なったら**、自動反映が止まります。「ファイルの最新版を開く」を押すと手描き分がライブラリにコピーされ、ファイル側の作品を開けます。自動での結合は行いません。

<details>
<summary>連携するファイルやポートを変える</summary>

```sh
node studio.cjs serve art/current.json --port 4174
```

指定したファイルがなければ、白紙の作品を作ります。対象は指定した1作品です。「動きをつける」で作った別作品を連携したい場合は、JSONを保存し、そのファイルを指定して起動し直してください。

サーバーは `127.0.0.1` だけで待機し、指定したJSONとエディタを配信します。共有PCでは他のローカル利用者もアクセスできるため、必要な間だけ起動してください。

</details>

## バナーを作る

[READMEのバナー](banner.gif)は [banner.cjs](../examples/banner.cjs) で描いた横長の作品です。5つのレイヤーに夜空、惑星、タイトル、宇宙ねこ、星の光が入っています。

```sh
node studio.cjs render examples/banner.cjs --size 256x64 --scale 4 --out dist/banner
```

`dist/banner/editor.html` を開き、「タイトル」の目のアイコンを押すと、文字のない宇宙が見られます。自分の絵を描き足すときはレイヤーを追加してください。書き出した `preview.gif` は 1024 × 256 px です。

## コマンド一覧

| コマンド | 用途 |
| --- | --- |
| `new` | 新しい作品JSONを作成。既存ファイルの上書きはしません。 |
| `check` | 作品の形式を検証し、サイズ・層数・色数・コマ数・再生時間を表示。 |
| `render` | 作品JSONまたは作例のコードから画像と編集用ファイルを出力。 |
| `serve` | 1つの作品JSONをブラウザと共有。 |
| `palettes` | 標準パレットの名前とカラーコードを表示。 |

```sh
node studio.cjs new art/fox.json --size 48x32 --frames 8 --ms 120
node studio.cjs check art/fox.json
node studio.cjs palettes
```

**注意**　`.cjs` はプログラムとして実行されます。信頼できるコードだけを実行してください。作品を受け渡すときはJSONを使えます。

### 解像度と色を指定する

```sh
node studio.cjs render examples/potion.cjs --size 32,64 --out dist/potion
node studio.cjs render dist/potion/art.json --size 32 --palette "Forest Walk" --out dist/forest
```

- **解像度**　新規作成や生成スクリプトの実行時に `--size` を省略すると、32・64・128pxの3種類を作ります。正方形は `--size 48`、長方形は `--size 48x32` と指定します。
- **既存の作品**　JSONを渡すと、収録されているサイズをそのまま出力します。`--size` を付ける場合は、収録済みのサイズを1つ選びます。
- **パレット**　`--palette` には標準パレット名か、エディタから保存したパレットJSONのパスを渡します。
- **倍率**　`--scale` はプレビュー用のGIFとPNGの倍率です。1〜32の整数を指定します。

### 1コマからアニメーションを作る

```sh
node studio.cjs render dist/cat/art.json --size 64 --motion float --amount 2 --frames 10 --ms 120 --out dist/float
```

`--motion` で `float`（浮遊）、`jump`（ジャンプ）、`breathe`（呼吸）、`wave`（風揺れ）から選びます。`--amount` は変化量をピクセルで指定します。`--frame` で元のコマ、`--layer` で動かすレイヤーを指定できます。番号はどちらも0始まりで、既定は先頭コマ・全レイヤーです。

### 出力ファイル

| ファイル | 内容 |
| --- | --- |
| `editor.html` | 作品を組み込んだ単体エディタ |
| `art.json` | 全サイズを含む再編集用の作品データ |
| `preview.gif` / `preview.png` | 指定倍率のループアニメーション / 先頭コマ |
| `still.png` / `sheet.png` | 等倍の先頭コマ / 全コマを横に並べた画像 |

複数サイズの作品では、出力先の直下に選択中のサイズの画像を、`32x32/` などのサブフォルダに各サイズの画像を保存します。

**同名の出力は置き換わります。** 手描きで直した作品を残したいときは、別の `--out` を指定してください。入力が出力先の `art.json` 自身なら、そのJSONは書き換えません。

## 開発する方へ

作例のコードは `module.exports = (P, {w, h}) => { ... }` の形式で、サイズごとに1回呼び出されます。指定したサイズと異なる絵を返すと自動変換されます。小さな目や文字などは、各サイズで描き分けると読みやすくなります。[描画APIと短い作例](../AGENTS.md)も参照してください。

| 変更する部分 | ファイル |
| --- | --- |
| 描画・作品の検証・GIF | [core.cjs](../src/core.cjs) |
| 編集画面 | [studio.html](../src/studio.html) ・ [style.css](../src/style.css) ・ [ui.js](../src/ui.js) |
| ローカル連携・PNG | [server.cjs](../src/server.cjs) ・ [png.cjs](../src/png.cjs) |

ソース変更後はリポジトリのルートで実行します。

```sh
node build.cjs
node --test tests/*.test.cjs
```

`PixelStudio.html` と GitHub Pages 用の `docs/index.html` はビルドで生成されます。直接編集すると次回ビルド時に変更が失われます。`art/` と `dist/` はGit管理外です。
