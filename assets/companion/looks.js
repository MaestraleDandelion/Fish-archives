// 所有造型使用 scene.js 中同一套坐标。只写项目内的 SVG 片段，不能放入外部输入。
// 新增造型只需在下方追加一项。id 用作浏览器记录的稳定标识，name 用于无障碍描述。
// head 与 behind 跟着头转，shirt 跟随身体，在书和双手后方。没有的图层可省略。
// coat 可选，替换衣服底色。从 defaultLook 开始，按数组顺序循环。
export const defaultLook = 'whale';
export const looks = [
  {
    id: 'clip', name: '鲸尾发卡',
    head: `
      <path fill="var(--hair)" d="M262 75Q250 49 271 56C273 60 259 56 264 75Z"/>
      <g transform="rotate(12 300 114)">
        <path fill="#105485" d="M300 112Q292 99 278 99Q280 116 297 119L295 131Q300 133 304 131L303 119Q321 115 322 99Q306 100 300 112Z"/>
        <path fill="#82e7d9" d="M296 114Q287 112 284 105Q292 106 296 114M304 114Q307 106 316 105Q314 112 304 114"/>
      </g>`
  },
  {
    id: 'whale', name: '鲸鱼帽',
    head: `
      <path fill="#608ac3" d="M189 138C193 79 237 60 273 69Q291 73 309 85Q336 94 328 134L318 142Q248 86 189 138"/>
      <path class="hat-tail" fill="#608ac3" d="M306 88Q316 86 315 79Q304 75 313 58Q326 66 320 77Q329 68 342 74Q336 90 319 81L317 93Z"/>
      <path fill="#ffecd3" stroke="#213e62" stroke-width="1.5" d="M190 139C195 94 248 71 319 129L325 143Q244 78 190 139"/>
      <circle fill="var(--ink)" cx="278" cy="90" r="4.8"/>
      <path fill="#638dc6" stroke="#325884" stroke-width="1.6" d="M314 116Q334 119 343 147Q319 154 310 126"/>
    `
  },
  {
    id: 'beret', name: '贝雷帽',
    head: `
      <path fill="#2d5796" d="M278 64Q282 45 293 50Q296 54 289 54Q283 55 282 66Z"/>
      <path fill="#305d9e" d="M220 83C196 52 262 42 293 64C321 80 353 124 331 128Q274 86 220 83"/>
      <path fill="#23497c" stroke="#142e52" stroke-width="2" d="M216 86L220 80Q284 84 333 125L328 132Q272 92 216 86Z"/>
      <path fill="#ffbf3e" d="M298 76L311 79V100L304 95L298 100Z"/>
    `
  }
];
