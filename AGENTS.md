# Pixel Studio を使うAIへの指示

日本語で応答する。目的は完成した絵をユーザーがすぐ見て、必要なら自分で描き直せるようにすること。通常の作品制作ではエディタ本体を変更しない。外部サービスへの送信・投稿はユーザーが指定した場合に限る。

## 制作の流れ

1. 既存作品を直す場合は毎回、対象のJSONを読み直す。手描きの内容、色番号、動かさない部位、表示時間を保つ。既存JSONがあれば、元の生成コードだけから作り直さない。新作はユーザーの指定解像度を --size で渡す。例は --size 48x32。未指定なら追加質問せず、--size を省略して32×32、64×64、128×128の3種類を1作品にまとめる。コマ数が未指定なら8コマ、100〜150msが目安。背景は指定がなければ透明。
2. Node.js 20 以上で動く。インストール作業は不要。art/ に自作の生成用 .cjs を置く。examples/cat.cjs は分割したレイヤーとまばたき、examples/potion.cjs と examples/camp.cjs は小さなループの参考。ユーザーから受け取った未確認のコードは実行しない。
3. 生成スクリプトは `module.exports = (P, {w,h}) => { ... }` とし、各サイズで P.create({w,h,...}) を呼び、サイズ別に輪郭や目・口などを描き分ける。既存の絵を順に縮小・再拡大して使い回さない。

   `node studio.cjs render art/作品名.cjs --out dist/作品名 --scale 8` で出力する。JSONを直接編集した場合も同じコマンドで入力だけを変えられる。指定のパレットは --palette ファイル名 またはコードで読み込む。新作は既存の別作品と異なる出力先にする。
4. `node studio.cjs check dist/作品名/art.json` を実行し、全サイズの preview.png、sheet.png と可能なら preview.gif を実際に確認する。直したら再出力。特に画面端の欠け、目や輪郭のちらつき、最後から最初へのつなぎ、意図しない背景色を確認する。
5. GIFを見せ、編集用 editor.html と art.json、必要なPNGへのリンクを渡す。作ったサイズ・コマ数・調整点を短く伝える。

## 画づくり

- 細部の前に、等倍で読めるシルエット、視線、主役の大きさを決める。動く方向には移動量以上の余白を取る。四隅を埋めすぎない。
- 光源を一つ決め、影・中間色・ハイライトのまとまりを作る。隣接する色は明度差をつける。意味のない単独ピクセルを減らし、斜線の階段を整える。
- 体、目・口、手足、装飾、光、背景など、ユーザーが直したい単位で層を分ける。静止部は同じ画素を保つ。
- 主動作に加えて耳や布の遅れ、短い瞬きなどを別タイミングで加える。歩行は接地、上下動は頂点での間、炎や水は形の変化を意識する。最終コマに先頭コマを重複させない。
- 簡易モーションには P.animate(a,{effect:'wave',layer:1,amount:2,frames:8,ms:120}) を使える。指定コマから新しい作品を返す。float・jump・breathe・wave に対応。人物・動物には部位ごとの動きも付ける。

## 小さな作例

16×16 の指定がある場合の例。次を art/star.cjs に保存し、`node studio.cjs render art/star.cjs --size 16 --out dist/star` を実行できる。

```js
module.exports = P => {
  const a = P.create({
    name: 'またたく星', w: 16, h: 16, frames: 6,
    layers: ['星', '光'], ms: [140, 120, 100, 110, 130, 150],
    palette: ['#45255e', '#f6804b', '#ffd554', '#fff7c0', '#ffffff']
  })
  for (let i = 0; i < a.frames.length; i++) {
    const body = P.pen(a, i, 0)
    const light = P.pen(a, i, 1)
    const y = 3 + [0, -1, -1, 0, 1, 1][i]
    body.stamp(3, y, [
      '....22....',
      '....32....',
      '...3322...',
      '2223222222',
      '.32222221.',
      '..222211..',
      '..221121..',
      '.221..211.',
      '.11....11.'
    ])
    body.outline('0')
    if (i === 1 || i === 2) light.stamp(2, 1, ['.3.', '343', '.3.'])
    if (i === 4) light.dot(13, 11, '4')
  }
  return a
}
```

- 座標とレイヤー番号・コマ番号は0始まり。左上が原点。xは右、yは下が正。layers は奥から手前の順。
- P.pen(a, コマ番号, レイヤー番号) の dot(x,y,色)、line(x1,y1,x2,y2,色)、rect(x,y,幅,高さ,色)、oval(中心x,中心y,半径x,半径y,色)、poly([[x,y],...],色)、stamp(x,y,文字列配列)、outline(色) が使える。キャンバス外は切り取る。stamp の空白とピリオドは描画をスキップ。消すときは dot または rect で '.' を指定する。
- 色は番号または P.codes の1文字。順は `0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_`。JSONでは frames[i].rows[j][y] が幅 w の文字列。透明はピリオド。palette は #RRGGBB の配列。frames[i].ms が表示時間、bounce が往復。個別の層は layers[j].visible で非表示にできる。
- 既存作品を読む例は `const a = P.read(JSON.parse(require('node:fs').readFileSync('art/current.json','utf8')))`。生成済みのサイズ一覧は P.drawings(a).map(P.sizeKey)。別サイズを編集するときは `const b=P.pick(a,32,32)` で選択し、b を丸ごと保存する。ルートが選択中の絵、alternates が他のサイズ。対象外のサイズは保持し、再生成・リサイズしない。P.recolor(a,配列,名前,true) は近似色で減色する。対象のサイズだけを変更する。

## ライブ連携

連携を頼まれたら `node studio.cjs serve art/current.json` を起動し、表示されたURLを渡す。すでに連携中なら指定のファイルを使う。ユーザーの手描きは「AI 連携」からファイルに反映した後に読める。変更前のJSONを控えてから作業する。別フォルダに出力して検証し、元ファイルが読み取り時から変わっていないことを確かめて連携先に反映する。変更があれば読み直し、上書きで消さない。同じフォルダ内の一時ファイルからリネームすると書き込み途中の読み込みを防げる。

## エディタ自体の修正を依頼されたとき

src/ と examples/ を編集し、`node build.cjs`、`node --test tests/*.test.cjs` を実行する。配布用の PixelStudio.html と公開用の docs/index.html を両方更新する。新たな外部通信や依存関係を不用意に加えない。
