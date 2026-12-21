// README のバナーを再現するには --size 256x64 --scale 4 を指定します。
const cat = require('./cat.cjs')

// 1文字を8行のビットマップで定義。文字の「1」が描画するドットです。
const font = {
  P: ['111110','110011','110011','111110','110000','110000','110000','110000'],
  I: ['1111','0110','0110','0110','0110','0110','0110','1111'],
  X: ['110011','110011','110011','011110','011110','110011','110011','110011'],
  E: ['111111','110000','110000','111110','110000','110000','110000','111111'],
  L: ['11000','11000','11000','11000','11000','11000','11000','11111'],
  S: ['011111','110000','110000','011110','000011','000011','000011','111110'],
  T: ['111111','001100','001100','001100','001100','001100','001100','001100'],
  U: ['110011','110011','110011','110011','110011','110011','110011','011110'],
  D: ['111110','110011','110011','110011','110011','110011','110011','111110'],
  O: ['011110','110011','110011','110011','110011','110011','110011','011110']
}

function lettering(p) {
  for (const [word, left, face, shade, edge] of [
    ['PIXEL', 54, '#ffffff', '#d6dcff', '#7775c7'],
    ['STUDIO', 124, '#c0f775', '#9de365', '#428878']
  ]) {
    let x = left
    for (const letter of word) {
      const glyph = font[letter]
      glyph.forEach((row, y) => [...row].forEach((bit, dx) => {
        if (bit === '0') return
        p.rect(x + 2*dx, 22 + 2*y, 2, 5, edge)
        p.rect(x + 2*dx, 22 + 2*y, 2, 2, y < 6 ? face : shade)
      }))
      x += 2 * (glyph[0].length + 1)
    }
  }
}

function sky(p) {
  const colors = ['#131631','#191b3c','#21214c','#2b2761','#40327f','#5c48ad','#8864df','#b897ff']
  for (let x = 0; x < 256; x++) {
    const horizon = 54 + Math.floor((x-128)**2 / 1050)
    for (let y = 0; y < 64; y++) {
      const dist = horizon-y
      const dither = (x+y)%2 === 0 ? 0 : 1
      const band = [0,2,4,7,12,23,38].filter(t => dist+dither <= t).length
      const color = dist > 0 ? colors[band] : dist === 0 ? '#b7fff0' :
        dist >= -2 ? '#69d1ff' : dist >= -4 ? '#318bea' : '#2854ae'
      p.dot(x,y,color)
    }
  }
  for (let i = 0; i < 88; i++) {
    const x = (i*97 + 29)%256, y = (i*i*11 + i*7 + 3)%55
    if (x < 50 || x > 204 || y < 18 || y > 44) p.dot(x,y,i%4 ? '#655689' : '#b184ff')
  }
}

function planet(p) {
  const ring = ['#f28636','#ffbd47','#fff4de','#ffe989','#ffbd47']
  const bands = ['#e7baff','#b184ff','#8650ea','#5933ac','#372478']
  for (let x = -26; x <= 26; x++) for (let y = -21; y <= 21; y++) {
    const r = Math.hypot(x,y)
    const v = y + x*.38
    const orbit = Math.floor(Math.hypot(x, v*2.8)) - 20
    let color
    if (r <= 17) {
      const latitude = Math.floor(v - x*x*.013)
      const light = (x+y)*.6 + r*r*.019
      const stripe = [1,1,0,0,0,1,0,0,0,0,0,1][(latitude+36)%12]
      color = bands[Math.max(0,Math.min(4,Math.floor((light+20)/10)+stripe))]
      if (r >= 16 && x+y < -5) color = '#e7baff'
    }
    if (ring[orbit] && (r > 17 || v > 0)) color = ring[orbit]
    if (color) p.dot(x+229,y+31,color)
  }
}

module.exports = P => {
  const sprite = cat(P)
  const palette = [...sprite.palette,'#131631','#191b3c','#21214c','#2b2761','#40327f',
    '#5c48ad','#8864df','#b897ff','#d6dcff','#7775c7','#c0f775','#9de365','#428878']
  const art = P.create({name:'Pixel Studio', w:256, h:64, palette,
    layers:['夜空','惑星','タイトル','宇宙ねこ','星の光'],
    frames:sprite.frames.length, ms:sprite.frames.map(f => f.ms)})
  // 文字や背景は一度だけ描き、他のコマには行のコピーを渡します。
  const scenery = [sky, planet, lettering]
  scenery.forEach((draw,j) => {
    const pen = P.pen(art,0,j)
    const index = color => palette.indexOf(color)
    draw({
      dot: (x,y,color) => pen.dot(x,y,index(color)),
      rect: (x,y,w,h,color) => pen.rect(x,y,w,h,index(color))
    })
  })
  art.frames.forEach((frame,i) => {
    for (let j = 0; j < 3; j++) frame.rows[j] = art.frames[0].rows[j].slice()
    const actor = P.pen(art,i,3)
    for (const j of [1,2]) actor.stamp(-3,0,sprite.frames[i].rows[j])
    const glow = P.pen(art,i,4)
    for (const [x,y,t,c] of [[9,11,1,'F'],[15,48,3,'U'],[49,8,5,'J'],[86,14,2,'U'],
      [152,9,6,'F'],[191,47,1,'V'],[209,16,5,'F'],[241,49,7,'R'],[70,47,5,'F'],[248,8,4,'V']]) {
      const r = [1,1,2,2,1,1,0,0][(i+t)%8]
      glow.line(x-r,y,x+r,y,c)
      glow.line(x,y-r,x,y+r,c)
      if (r) glow.dot(x,y,6)
    }
  })
  return art
}
