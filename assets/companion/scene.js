// 以 768 × 512 为共同画布。嵌套的组分别负责整体浮动、关节动作和点击反馈。
const whale = `
  <g fill="#658abd">
    <g class="tail">
      <path d="M550 299C636 297 676 273 669 245C646 244 615 215 613 185Q662 197 685 232Q702 197 750 177C759 225 736 246 694 253Q678 283 639 307L585 325Z"/>
    </g>
    <path d="M19 341C10 253 119 244 203 246C402 238 489 299 612 293Q637 291 659 279L655 292C573 408 411 458 205 430Q48 412 19 341"/>
    <path fill="#ffeed7" d="M19 341C148 368 525 430 655 292C573 408 411 458 205 430Q48 412 19 341"/>
    <path fill="none" stroke="#7194be" stroke-width="3" d="M76 359Q97 394 123 404M113 369Q141 404 173 414M152 376Q188 414 222 421M199 382Q240 420 277 427M245 386Q292 425 323 426M298 388Q334 420 362 421"/>
    <path class="fin" stroke="#294e79" stroke-width="2.6" d="M319 333C355 329 443 389 454 406C416 426 302 391 289 351"/>
  </g>
  <circle class="whale-eye" cx="140" cy="315" r="8.5" fill="var(--ink)"/>
  <path fill="#ff856a" stroke="var(--ink)" stroke-width="3" d="M61 318Q81 329 103 325Q80 362 61 318Z"/>
  <path fill="var(--ink)" d="M61 318Q83 327 103 325Q76 338 61 318"/>
`;

const cat = `
  <g fill="#ab92cf">
    <path class="cat-tail" fill="none" stroke="#ad94d4" stroke-width="12" d="M155 240C114 244 110 215 132 213"/>
    <path stroke="#342952" stroke-width="2" d="M153 219Q126 250 153 251H181Q181 223 172 216Z"/>
    <path d="M161 231Q145 250 172 251H186L174 222Z"/>
    <path stroke="#3e3668" stroke-width="1.8" fill="none" d="M171 229Q187 259 166 248L161 237M181 250Q193 253 177 230M165 249Q161 236 150 241"/>
    <g class="cat-head">
      <path d="M144 201L139 176Q138 171 155 188L169 185Q175 159 184 187Q201 210 175 221C157 231 132 220 144 201"/>
      <g fill="var(--ink)" class="cat-eyes"><ellipse cx="160" cy="208" rx="3" ry="3.6"/><circle cx="180" cy="201" r="3"/></g>
      <path stroke="var(--ink)" stroke-width="1.9" fill="none" d="M167 211Q170 215 172 210Q177 213 177 208M150 215L139 211M150 219L139 220M185 200L190 196M186 204L192 203"/>
    </g>
  </g>
`;

const dragon = `
  <g fill="#d5c6ef">
    <path fill="none" stroke="#c7b4e3" stroke-width="10" d="M366 254Q399 268 405 237"/>
    <path fill="#ac8ecf" d="M397 237Q398 225 416 224Q421 235 418 244Z"/>
    <path d="M348 202Q355 223 341 245Q331 254 340 257L379 261Q398 239 368 224L366 203Z"/>
    <g class="wing">
      <path fill="#b99fda" stroke="#8067ac" stroke-width="2" d="M366 227L381 200Q403 199 411 216Q395 212 395 226Q388 223 386 234Z"/>
      <path fill="none" stroke="#826caf" stroke-width="2.5" d="M375 228L382 203L394 222M382 203L405 212"/>
    </g>
    <path fill="#d5c6ef" stroke="#967cbb" stroke-width="1.7" d="M368 230Q343 246 357 258Q389 269 385 244M349 240Q327 259 347 257L356 244"/>
    <path fill="none" stroke="#9376b5" stroke-width="1.4" d="M342 252L339 256M346 252L343 257M363 251Q356 254 358 258M366 254L362 259M369 255L367 260"/>
    <g class="dragon-head">
      <path fill="#fff0d8" d="M347 185Q366 163 387 173Q367 178 357 192M357 190Q379 175 394 185Q374 188 362 200"/>
      <path d="M334 193Q348 175 366 192L381 195Q378 201 369 202L380 209Q374 215 367 211L374 222L360 217L347 211Q321 215 318 204Q315 189 334 193Z"/>
      <ellipse cx="346" cy="198" rx="3.3" ry="3.6" fill="var(--ink)"/>
      <path fill="#ff927d" stroke="var(--ink)" stroke-width="1.7" d="M325 204Q330 206 334 203Q330 213 325 204Z"/>
      <path stroke="#635b8e" stroke-width="2" d="M322 198L323 197M327 199L328 198"/>
    </g>
  </g>
`;

const reader = `
  <g fill="var(--coat)" stroke="#28466a" stroke-width="2">
    <path d="M206 229Q191 270 233 268L289 278Q344 284 314 234Z"/>
    <g class="leg-left">
      <path fill="#ffdbb6" d="M189 291Q198 229 233 259Q247 267 223 304Z"/>
      <path fill="#ffeeda" stroke="none" d="M189 291L193 277Q215 276 230 291L224 305Z"/>
      <path fill="#2f4870" d="M188 285Q209 284 226 301Q213 340 180 319Q175 316 179 307Z"/>
    </g>
    <g class="leg-right">
      <path fill="#ffdbb6" d="M231 297Q247 232 280 260Q298 270 267 313Z"/>
      <path fill="#ffeeda" stroke="none" d="M231 296L236 279Q259 278 277 296L267 313Z"/>
      <path fill="#2f4870" d="M231 286Q254 286 271 303Q257 349 221 327Q214 323 218 313Z"/>
    </g>
  </g>
  <g class="breath">
    <path fill="var(--coat)" stroke="#233d61" stroke-width="2.5" d="M205 245C179 243 189 200 223 185Q260 165 296 187C336 209 332 263 290 248Z"/>
    <path fill="#ffdab6" d="M235 174L252 196L277 176Z"/>
    <path fill="none" stroke="#33517c" stroke-width="3" d="M233 181L251 196L275 183"/>
    <g data-layer="shirt"></g>
    <g class="head">
      <g data-layer="behind"></g>
      <path fill="var(--hair)" d="M187 171Q167 164 181 143C188 132 186 99 216 84C244 59 300 67 317 106C330 135 366 165 318 181Q312 188 294 184Q282 195 260 180L217 175Q189 190 187 159Z"/>
      <path fill="#ffdab7" stroke="#183653" stroke-width="2.1" d="M209 119Q226 72 281 101Q313 122 302 159Q292 194 229 177Q196 169 209 119"/>
      <path fill="var(--hair)" d="M210 105Q225 66 275 84L308 120L301 139L280 131L281 115L277 130L252 125L255 109L247 125L236 125L236 115L232 124L211 123L204 143Z"/>
      <path fill="none" stroke="#274462" stroke-width="1.8" d="M194 160Q197 175 212 177M205 146Q206 122 224 103M237 113L235 124M258 103Q250 117 250 124M280 114L283 130M295 123Q301 134 302 145M323 161Q321 182 298 184"/>
      <g fill="var(--ink)" class="eyes">
        <ellipse cx="231" cy="148" rx="5.6" ry="6.7"/>
        <ellipse cx="278" cy="154" rx="5.6" ry="6.7"/>
      </g>
      <path fill="none" stroke="var(--ink)" stroke-width="2.6" d="M244 162Q251 171 260 162"/>
      <g data-layer="head"></g>
    </g>
    <g class="book">
      <!-- 从封面一侧看书，页根固定在书脊，封面遮住内页下半部。 -->
      <path class="page" fill="#fff9e9" stroke="#24405a" stroke-width="1.8">
        <animate attributeName="d" begin="indefinite" dur="1.05s" restart="whenNotActive"
          keyTimes="0;0.14;0.30;0.43;0.54;0.67;0.84;1"
          values="
            M244 212 Q221 201 201 200 Q198 204 196 207 Q218 211 242 221 Z;
            M244 212 Q227 193 205 192 Q201 197 197 202 Q219 202 242 221 Z;
            M244 212 Q232 190 225 187 Q215 186 207 192 Q228 196 242 221 Z;
            M244 212 Q238 191 244 186 Q235 185 226 188 Q237 197 242 221 Z;
            M244 212 Q251 191 261 187 Q251 185 243 186 Q239 196 242 221 Z;
            M244 212 Q259 196 280 193 Q274 188 265 187 Q252 191 242 221 Z;
            M244 212 Q259 205 285 203 Q282 197 276 194 Q258 194 242 221 Z;
            M244 212 Q263 209 285 209 Q284 205 282 202 Q264 202 242 221 Z"/>
      </path>
      <path fill="#ffecd2" stroke="var(--ink)" stroke-width="2.6" d="M186 203L197 195Q225 198 244 210Q268 195 286 199L291 206L287 246L241 255L196 241Z"/>
      <path fill="none" stroke="#19354f" stroke-width="2.6" d="M186 203Q213 204 242 218Q267 207 291 206"/>
      <path fill="none" stroke="#efc99d" stroke-width="2" d="M242 220L241 253"/>
      <path fill="#ff8938" d="M248 217L257 214L258 244L254 239L249 245Z"/>
      <path fill="#ffdab7" stroke="#223d5d" stroke-width="2.4" d="M182 226C171 241 200 260 205 240C207 227 190 218 182 226M298 228C282 217 267 240 284 249C300 254 309 236 298 228"/>
    </g>
  </g>
`;

export const scene = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 26 768 476" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
  <g fill="#85e3df">
    <circle class="bubble" cx="143" cy="100" r="9"/>
    <circle class="bubble" cx="125" cy="124" r="5"/>
    <circle class="bubble" cx="486" cy="134" r="10"/>
    <circle class="bubble" cx="471" cy="162" r="5"/>
  </g>
  <path class="ripple" fill="none" stroke="#84e3dd" stroke-width="4" d="M174 452C-77 479 642 499 560 457Q547 452 514 450"/>
  <g class="float">${whale}${cat}${dragon}${reader}</g>
</svg>`;
