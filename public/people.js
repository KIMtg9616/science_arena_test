import {CHIPS} from './catalog.js';
import {heroById} from './engine.js';
// Face contours are local to one of the four supplied atlases. The coordinates
// are in image pixels, relative to each cell. Each rig stands at its foot pivot.
const TAU=2*Math.PI,clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const ink='#17131a',ivory='#fcf3db',brass='#e8b561',deep='#402918';
// id, neck x/y, pixels per reference pixel, coat colours, coat length,
// cloth sample rectangle and silhouette in the local 313.5 px portrait cell.
// Portrait, costume, movement, gear and FX use the same canonical scientist id.
const additions=[
 ['young',115,201,.164,'#10121a','#202029','#52515a','#614c3d',34,[6,286,58,26],
  'M58 39 Q63 28 79 31 Q86 7 110 13 Q118 5 130 9 C144 3 154 11 162 21 Q184 21 186 40 Q205 43 200 62 Q218 69 211 90 Q222 105 207 116 L205 140 Q210 161 201 180 L195 204 Q190 215 169 212 Q146 211 133 191 L87 176 Q68 184 53 165 Q34 159 38 145 C19 141 28 112 33 108 Q21 87 38 72 Q35 58 47 55 Q46 43 58 39 Z'],
 ['faraday',125,215,.155,'#121319','#29272a','#615850','#3b3030',29,[3,269,55,41],
  'M48 54 Q45 23 84 23 Q99 0 134 7 Q152 10 169 8 C195 5 215 26 216 52 L231 65 L222 65 Q243 79 230 99 Q228 117 213 128 Q204 140 207 165 L203 189 Q202 207 186 216 Q164 225 153 222 Q128 217 116 204 L93 188 L84 172 Q60 172 56 151 Q24 148 26 120 L38 103 Q15 85 36 63 Z'],
 ['bohr',121,237,.143,'#201c21','#50454a','#8a7972','#372c2c',18,[11,252,55,52],
  'M66 103 Q60 79 72 63 C87 19 115 10 138 12 Q167 5 194 26 L197 33 Q224 47 223 86 L218 109 Q228 123 216 132 C213 160 211 185 199 207 Q190 230 176 240 Q166 247 152 243 Q127 237 96 205 L85 166 Q66 154 71 128 Q63 115 66 103 Z'],
 ['maxwell',143,210,.151,'#151116','#2e292a','#675246','#4c3a2e',29,[3,287,61,23],
  'M60 77 Q56 46 86 41 Q104 6 141 9 Q166 4 190 22 L210 41 C227 50 254 52 245 84 Q250 99 233 111 L236 130 Q244 141 239 146 L253 163 L249 163 Q269 177 263 196 Q280 210 275 235 L282 230 Q271 260 251 264 L245 272 L238 263 L227 284 L209 270 L204 276 L187 268 Q168 284 146 274 L142 282 Q117 272 124 251 L119 252 L122 237 Q94 211 105 184 L97 166 Q79 154 77 142 Q52 134 59 112 Q39 103 47 86 Z'],
 ['boyle',117,189,.167,'#191218','#36272a','#65423a','#774732',37,[218,277,28,29],
  'M39 49 Q54 9 85 8 Q106 1 133 6 Q156 1 175 5 Q209 10 202 32 Q220 46 210 63 C224 71 216 92 209 100 Q225 123 211 144 Q225 159 218 187 Q237 197 225 219 Q241 232 235 249 Q260 264 248 285 L237 275 Q221 293 209 273 L201 278 L196 248 Q182 240 182 208 L158 193 Q139 202 110 186 L114 213 Q124 229 120 248 Q137 274 124 294 L126 284 Q110 307 87 298 Q65 310 57 293 L42 288 Q15 286 22 264 Q4 257 10 231 L19 215 Q0 204 13 176 Q2 153 12 141 Q1 132 8 109 Q4 80 18 74 Q16 52 39 49 Z'],
 ['lechatelier',125,203,.163,'#121215','#252426','#575052','#342d29',25,[2,245,53,60],
  'M41 96 Q28 79 41 63 L37 57 L53 49 Q50 29 80 26 L75 21 Q99 8 136 8 Q171 9 193 31 Q209 46 215 65 L208 59 Q223 77 213 96 L209 121 L206 127 L202 158 Q216 174 210 194 L216 188 Q221 206 216 213 Q226 235 210 244 L217 244 L199 255 L181 252 L176 258 L161 252 L141 254 L127 236 Q105 226 93 208 Q83 195 77 158 Q52 148 53 102 Z'],
 ['hodgkin',137,204,.16,'#171323','#343043','#615672','#423744',43,[15,251,49,56],
  'M45 84 Q44 41 72 30 Q85 10 109 10 Q138 0 164 8 Q196 17 206 41 L211 74 Q241 99 217 132 Q205 146 205 168 C206 195 192 210 173 214 L162 227 L138 225 Q112 219 99 198 Q70 198 52 176 Q34 174 31 159 C9 148 28 126 30 116 Q20 96 45 84 Z'],
 ['avogadro',124,199,.168,'#171417','#312d2f','#615852','#584639',31,[18,273,50,35],
  'M57 72 Q71 33 89 26 Q130 0 163 9 Q200 11 216 38 Q236 57 227 94 L224 113 Q230 137 213 154 L207 175 L198 196 Q189 217 165 206 L142 200 Q112 184 94 160 Q79 163 69 149 Q53 136 53 120 Q41 99 54 72 Z'],
 ['schleiden',114,202,.160,'#161418','#382d29','#68554c','#57463a',28,[0,264,54,43],
  'M26 74 Q36 36 75 31 Q96 0 134 4 Q173 4 189 35 Q208 46 209 64 Q221 81 212 98 L218 102 L213 132 Q217 147 211 162 Q221 185 218 194 L222 193 Q216 210 201 217 L205 224 Q182 238 164 237 L169 241 L135 239 L127 245 Q95 235 81 215 L75 199 Q57 193 61 174 Q28 172 21 149 L23 143 Q4 139 10 118 Q0 84 25 71 Z'],
 ['ingenhousz',122,197,.166,'#351619','#7c342b','#b16b52','#733e32',34,[0,271,56,35],
  'M38 80 Q42 49 61 33 Q84 4 115 6 Q169 0 193 42 L201 73 C216 69 232 108 217 127 L210 138 Q218 163 201 187 Q197 202 173 205 L134 199 Q99 193 78 173 Q79 184 66 198 L61 207 L31 225 Q16 207 34 193 Q43 182 53 187 Q39 164 56 148 Q16 156 29 112 Q20 91 38 80 Z'],
 ['mcclintock',125,220,.150,'#13182b','#2d3857','#606e90','#e4d7bf',39,[13,259,56,49],
  'M28 88 Q25 53 51 27 Q66 9 87 10 Q120 0 158 7 C181 14 206 12 202 52 Q225 62 215 93 Q228 103 210 128 L216 145 Q211 155 214 176 Q212 205 197 214 L176 223 L160 243 L133 235 L93 204 L88 181 Q62 199 46 162 C16 155 3 124 20 103 Q10 93 28 88 Z'],
 ['fleming',120,215,.151,'#746862','#d4c9b8','#fff8ec','#615145',38,[7,208,40,56],
  'M43 96 Q45 54 63 37 Q80 13 108 9 Q132 3 154 9 Q180 6 194 38 C213 54 220 82 205 104 L202 116 L199 142 Q190 177 176 203 Q170 214 154 226 L142 234 L124 226 L89 209 L61 181 L51 153 Q41 154 37 135 Q30 116 35 100 Q37 90 43 96 Z'],
 ['lehmann',119,208,.16,'#171420','#332735','#584859','#241c26',48,[7,262,59,43],
  'M24 71 Q23 41 49 26 Q89 3 126 6 Q150 5 164 17 Q181 29 182 45 Q195 58 201 80 Q208 100 198 111 L191 154 Q190 181 173 202 L159 222 L132 223 L98 207 L69 177 Q73 207 49 206 Q24 202 33 167 Q11 166 7 141 Q11 117 24 119 Q6 100 24 71 Z'],
 ['lorenz',118,221,.155,'#111729','#242a3e','#475169','#2a3546',19,[216,259,64,48],
  'M27 112 Q20 66 50 42 Q74 11 103 10 Q136 11 163 44 Q177 61 176 93 L185 94 L181 108 Q196 132 175 151 Q181 181 163 202 L155 216 L136 228 L112 224 L80 209 L52 181 L47 176 Q34 176 25 147 Q13 124 26 112 Z'],
 ['kepler',124,199,.161,'#140f14','#382320','#765039','#67412c',34,[4,261,60,43],
  'M40 72 Q58 16 107 6 Q153 -2 184 36 Q199 50 200 83 Q227 100 199 128 L198 153 Q230 166 246 191 C264 218 238 262 204 289 Q157 302 121 286 Q51 278 18 249 Q2 242 4 216 L4 176 Q8 143 54 132 Q45 119 37 98 Q27 87 40 72 Z'],
 ['hess',110,219,.154,'#0d1320','#1b2635','#45546b','#162031',19,[64,272,38,36],
  'M9 48 C34 0 89 3 138 3 Q180 1 197 11 C227 31 214 57 199 77 Q217 92 186 98 L182 136 L181 181 Q179 210 151 218 L131 225 L114 231 L84 209 L48 177 L44 161 C28 146 32 112 47 117 L38 108 C16 98 -3 76 9 48 Z']
];

function contour(path){
 return path.match(/[MLQCZ][^MLQCZ]*/g).map(s=>[s[0],...s.slice(1).trim().split(/ +/).filter(Boolean).map(Number)])
}
const originalCast=[
 // id, near side, neck center, art scale, cloth tones, waistcoat, equipment light, matte
 ['newton',1,182,.167,'#171419','#392b28','#695342','#ae8761','#85ddff',
  'M122 23 Q155 3 190 9 Q209 12 219 16 C235 4 268 4 288 27 Q310 41 302 56 Q314 81 303 94 L297 119 C311 131 327 147 317 169 Q347 185 331 207 Q351 220 346 246 Q354 286 312 298 Q283 312 272 289 Q279 298 297 279 Q271 285 266 264 L249 259 L239 300 L184 335 L120 310 L115 271 C102 297 58 326 32 297 Q47 302 48 290 Q15 294 23 263 Q7 235 31 204 Q18 179 45 156 Q33 123 72 102 Q91 94 94 73 Q93 39 129 30 Z'],
 ['tesla',-1,183,.146,'#0e1320','#29313e','#4b5564','#233045','#58deff',
  'M75 101 C53 83 65 55 81 46 Q90 28 117 26 Q145 4 180 8 C228 3 254 15 263 45 Q285 70 286 115 C309 114 298 180 261 186 L264 222 L216 253 L151 284 L146 276 Q138 275 135 266 L123 243 L116 223 L111 211 L108 190 L96 181 L84 150 L80 136 L78 102 Z'],
 ['einstein',1,187,.150,'#32201b','#755440','#b68b65','#524035','#bcabff',
  'M82 60 Q80 21 121 27 Q148 15 172 24 Q202 6 212 24 Q240 9 245 29 Q261 19 282 46 L266 42 Q315 66 291 77 Q318 86 312 111 L306 103 Q312 135 327 139 L319 142 Q347 165 312 183 L316 170 Q293 210 273 201 L266 199 L261 211 Q267 222 257 237 Q253 266 223 275 L219 287 L159 274 L115 242 L94 218 Q71 246 46 226 L58 219 Q22 213 23 179 L19 190 Q10 166 36 149 Q20 124 45 113 Q28 102 55 80 Q43 77 37 86 Q49 67 82 60 Z'],
 ['curie',-1,190,.154,'#0e1019','#242434','#4b4656','#161522','#8bffc0',
  'M89 115 C58 100 56 52 85 38 Q88 19 113 19 Q142 4 197 9 C250 2 287 39 291 76 Q319 89 301 121 Q311 159 280 185 L253 212 L237 222 L178 287 L160 283 L150 256 Q124 253 120 237 L104 200 L105 185 L102 163 L107 150 L103 130 Z'],
 ['mendeleev',1,182,.143,'#19141b','#392b30','#675052','#48363a','#ffa746',
  'M13 205 Q11 177 48 137 Q37 127 62 101 Q65 49 120 24 Q157 4 205 8 Q239 8 254 41 Q280 36 299 81 C333 117 319 159 349 213 L317 202 L305 233 L271 275 L284 309 L269 332 L269 320 L252 345 L253 336 L225 349 L232 338 L205 348 L206 336 L178 337 Q145 327 126 277 L100 246 Q71 255 57 230 L61 217 L33 239 L45 201 Q27 230 10 230 L21 202 Z'],
 ['lavoisier',1,157,.181,'#1a181c','#373033','#645054','#977551','#ff9942',
  'M58 92 C51 69 69 52 72 42 Q92 19 136 14 Q156 6 184 9 Q238 10 243 67 Q262 71 256 98 Q276 114 266 142 L248 155 L252 164 Q252 196 236 206 L219 214 L217 253 L180 278 L113 247 L101 217 L83 228 L64 252 L55 247 L62 221 L47 237 L53 208 L78 203 L80 181 Q52 194 34 166 Q13 141 42 119 Q31 108 58 92 Z'],
 ['darwin',1,150,.149,'#151516','#372c26','#6b5141','#4f392e','#ace777',
  'M61 53 Q83 25 139 14 Q180 3 224 42 Q239 58 240 88 L253 112 L240 143 L255 167 C275 197 275 214 290 236 L284 237 L302 276 L292 269 L287 299 L277 289 L267 312 L253 302 L246 323 L236 313 L226 326 L203 314 L203 322 Q146 298 114 261 L78 226 L79 197 Q45 210 39 178 L33 194 Q20 167 45 151 L42 135 Q44 112 60 97 Q51 80 61 53 Z'],
 ['mendel',-1,184,.161,'#111419','#29272a','#4d4742','#252127','#84ffab',
  'M72 96 Q51 70 78 49 Q102 34 124 17 Q158 3 211 9 C250 7 251 46 271 75 Q303 91 287 128 Q257 160 263 162 Q263 191 247 193 L232 209 L241 219 Q216 241 174 271 L133 274 L117 254 Q109 242 110 227 Q94 217 98 210 L91 184 L92 168 L80 151 L76 133 Q66 130 75 117 Z'],
 ['pasteur',1,170,.142,'#13181d','#32363a','#595b58','#635650','#69ffde',
  'M79 98 C62 46 100 26 131 19 Q147 5 194 9 Q240 11 260 56 Q269 82 256 103 L262 132 L260 149 Q280 160 264 199 L261 219 L249 237 Q233 257 217 262 L182 271 L118 240 L115 230 L101 202 L97 178 Q67 181 79 139 L84 127 Z'],
 ['wegener',-1,165,.145,'#232734','#555053','#827360','#484654','#88e4ff',
  'M92 67 Q114 24 155 19 Q171 13 196 22 Q245 34 249 97 L252 133 Q275 121 265 165 Q261 181 249 185 Q238 190 229 200 L197 229 Q177 252 152 257 Q119 260 103 225 Q89 208 88 183 L84 177 L79 143 Q72 134 74 126 L79 112 Z'],
 ['hutton',1,160,.160,'#2a1e1b','#644332','#a27351','#92745a','#ff9b50',
  'M56 107 Q36 54 111 30 Q119 12 168 13 Q212 14 226 42 Q235 65 234 92 L250 118 L245 136 Q251 157 227 160 L228 188 Q219 218 188 228 L184 232 L197 262 L167 289 L105 252 L94 216 L77 185 Q58 186 48 162 Q35 147 56 107 Z'],
 ['tharp',1,173,.163,'#331e32','#75445b','#ba7989','#42263c','#64e9ff',
  'M76 52 Q85 21 122 25 C141 10 161 5 192 9 Q231 4 239 37 Q245 44 257 84 C275 106 270 125 255 154 Q250 192 237 203 Q219 218 202 224 L181 244 L148 233 L110 218 Q89 239 69 226 Q76 207 54 199 Q16 183 25 145 Q11 121 38 97 Q24 69 76 52 Z']
].map(([id,orient,cx,unit,shadow,cloth,edge,vest,light,path],slot)=>{
 return Object.freeze({id,slot,orient,cx,unit,shadow,cloth,edge,vest,light,outline:contour(path),atlas:'roster',cell:362,index:slot,tool:slot});
});
const addedCast=additions.map(([id,cx,cy,ratio,shadow,cloth,edge,vest,drop,swatch,path],index)=>{
 const h=heroById(id);
 if(h.id!==id||h.portrait!==index)throw new Error('Unexpected portrait index for '+id);
 return Object.freeze({id,slot:index+12,orient:1,cx,cy,ratio,shadow,cloth,edge,vest,light:h.color,
  outline:contour(path),atlas:'scientists',cell:313.5,index,swatch,drop,tool:h.theme,
  skirt:['hodgkin','mcclintock','lehmann'].includes(id),
  stock:['young','boyle','avogadro','ingenhousz','kepler'].includes(id)
 })
});
// The two additional sheets have three and five columns. All coordinates below
// are local to the portrait. Each path follows the individual's hairline, ears,
// cheeks and chin or beard, with a pivot at the neck and a garment sample.
const portraitActors=[
 ['hawking',228,315,.113,'#100e17','#30232b','#604d53','#2b2530',15,[27,353,66,65],28,
  'M59 138 Q63 103 92 81 Q116 51 157 36 C189 20 219 26 247 43 Q277 51 298 76 Q313 89 326 118 Q334 118 337 134 L342 144 Q351 168 353 198 L361 224 Q370 262 362 293 Q349 331 322 343 Q286 349 252 336 L222 317 L174 293 Q154 284 131 279 Q108 289 102 260 Q95 246 86 237 Q77 226 99 231 L110 232 Q75 204 76 159 Z'],
 ['galileo',179,304,.112,'#100e12','#252027','#534441','#261e1b',52,[16,437,57,65],23,
  'M39 179 Q59 156 81 153 Q57 142 62 112 Q58 96 77 80 Q82 51 107 43 Q134 20 151 23 Q180 5 212 14 Q231 12 245 36 Q275 31 292 55 Q310 71 303 92 Q318 105 313 128 Q330 153 317 182 Q331 208 320 229 Q338 245 336 263 Q352 287 340 299 Q361 344 341 367 L335 358 Q333 384 311 394 L308 383 L293 397 L284 384 Q257 409 236 399 L240 389 Q215 404 202 378 Q183 381 163 352 Q143 353 129 325 Q108 296 117 263 Q91 259 82 234 Q60 247 48 224 Q31 211 39 179 Z'],
 ['rutherford',181,307,.111,'#18151a','#433b3a','#857973','#4b4140',18,[360,403,65,70],14,
  'M78 171 Q66 132 86 90 Q90 64 113 44 Q134 26 163 20 Q197 2 222 13 Q258 10 271 42 Q296 58 308 96 L317 132 L318 155 Q332 187 322 220 L319 248 Q312 285 299 299 Q276 324 245 322 Q204 315 183 298 L139 267 L127 249 Q110 252 92 230 Q72 207 80 186 L86 177 Z'],
 ['heisenberg',163,336,.108,'#15161d','#403c42','#71665e','#39353b',16,[359,392,59,64],24,
  'M28 125 Q31 98 63 72 Q75 44 104 38 Q133 24 159 25 Q192 3 214 22 Q241 14 258 43 Q292 45 296 82 Q300 107 291 147 Q304 142 305 162 L300 192 L297 234 Q302 302 270 329 Q250 349 216 346 Q187 347 151 315 Q132 299 115 265 Q94 263 74 242 Q54 212 67 194 Q45 183 48 148 L38 150 Z'],
 ['schrodinger',172,337,.109,'#241920','#735440','#b7946d','#563b30',17,[341,400,66,61],29,
  'M24 90 Q25 68 51 60 Q58 33 83 28 Q97 3 135 8 L153 1 L227 2 Q258 5 262 29 Q285 24 289 65 Q317 67 315 101 Q323 114 303 133 L297 173 Q306 186 298 226 Q298 244 284 249 Q284 306 251 334 Q225 358 189 345 C149 338 122 304 102 262 Q83 272 59 233 Q45 208 57 192 L47 165 Q22 157 26 131 Q7 110 24 90 Z'],
 ['feynman',174,317,.111,'#130f17','#30282a','#62524b','#262124',16,[369,398,65,67],30,
  'M47 153 Q27 137 52 102 Q47 65 81 62 Q83 36 112 35 Q134 9 164 27 C199 15 236 0 264 24 Q292 24 284 51 Q320 56 317 88 Q342 105 324 140 L315 154 L319 185 Q329 222 317 262 Q316 302 285 327 Q257 348 226 339 Q179 323 141 292 Q111 310 92 283 Q66 293 70 270 Q37 266 59 242 C24 247 41 208 32 203 Q18 167 47 153 Z'],

 ['dalton',111,211,.169,'#12121a','#242328','#545058','#674632',32,[4,268,52,45],25,
  'M31 125 Q18 96 30 67 Q29 40 59 36 Q66 24 82 26 Q91 1 117 8 Q139 0 163 17 Q190 18 198 56 L203 92 L208 109 Q229 122 210 138 L207 154 Q204 195 185 212 Q158 235 120 219 Q83 209 67 177 Q50 177 39 154 Q31 142 36 128 Z'],
 ['bunsen',119,191,.179,'#151419','#322d2d','#655450','#45312a',24,[16,239,49,43],31,
  'M16 103 Q0 87 37 72 Q29 50 56 47 Q57 27 89 30 Q90 5 121 10 Q145 1 169 19 Q190 28 199 49 Q217 61 214 82 Q242 84 230 122 Q218 131 211 149 Q231 153 229 178 Q249 187 242 203 Q261 226 242 244 Q244 263 222 278 L214 271 Q199 286 183 275 Q160 284 149 270 Q128 271 120 253 Q88 247 79 222 Q57 207 64 174 Q42 181 26 169 Q8 158 25 143 Q4 129 16 103 Z'],
 ['arrhenius',107,207,.175,'#171218','#352b29','#71544c','#41302a',21,[14,256,46,48],32,
  'M21 104 Q22 65 49 43 Q64 20 93 14 Q124 1 148 7 Q185 13 198 41 Q207 61 204 92 L202 104 Q204 120 200 137 Q216 140 217 178 L208 170 Q212 203 181 211 Q155 223 122 211 L86 195 L52 164 Q33 159 29 125 Q26 114 31 106 Z'],
 ['lewis',108,208,.173,'#1e171b','#4c3931','#735e54','#41312c',16,[10,264,48,45],33,
  'M33 125 Q23 90 32 65 C43 37 73 18 107 11 Q138 1 162 19 Q190 33 196 65 L199 93 Q194 100 210 118 Q218 127 199 134 L205 164 Q219 209 193 216 Q173 226 142 216 Q101 204 85 173 Q62 178 52 148 L50 145 Q44 142 33 125 Z'],
 ['joliot',124,205,.175,'#17121b','#39303d','#6f596e','#352b39',45,[12,287,47,32],34,
  'M18 83 Q13 57 37 40 C48 4 84 11 104 8 Q135 0 157 16 Q183 8 197 35 Q217 45 214 82 Q227 105 217 135 Q213 154 193 160 Q192 195 175 207 Q154 228 133 217 L92 202 L74 184 Q68 208 52 195 Q33 194 29 175 Q7 173 10 150 Q-1 132 15 112 Q3 95 18 83 Z'],

 ['hooke',116,205,.169,'#130f16','#322023','#6d4534','#523728',39,[258,257,46,43],18,
  'M23 80 Q23 48 51 36 Q50 13 84 14 Q106 2 130 6 C151 7 175 4 189 27 Q218 30 218 72 Q237 83 221 113 Q243 130 235 155 Q258 181 236 204 Q253 230 234 246 Q242 276 221 283 L208 274 Q208 300 182 302 Q201 277 183 265 Q175 246 175 207 L151 209 L101 194 L99 224 Q111 249 99 268 Q96 296 70 301 Q77 283 62 272 Q35 292 20 265 Q9 251 25 228 Q4 223 12 191 Q2 158 26 146 Q9 120 26 110 Z'],
 ['linnaeus',123,209,.171,'#361812','#86411c','#ca883c','#895123',36,[16,270,47,41],19,
  'M16 107 Q10 83 29 77 Q12 61 34 44 Q47 25 67 19 Q87 3 118 5 Q155 0 175 30 Q204 46 202 79 Q230 80 209 108 Q228 126 214 145 Q224 167 200 175 Q193 208 168 217 Q139 224 111 206 L83 181 Q61 193 75 211 Q92 236 62 249 Q38 245 51 224 Q24 231 24 207 Q7 194 27 176 Q4 161 20 140 Q-2 130 16 107 Z'],
 ['jenner',110,205,.171,'#181219','#3c2c2a','#765f4b','#885331',36,[16,254,48,42],26,
  'M14 118 Q6 107 25 96 Q19 64 45 41 Q49 21 80 16 Q118 -1 147 10 Q179 6 186 43 Q211 55 201 87 Q219 106 197 121 Q208 147 184 166 Q187 194 164 208 Q129 225 92 199 L60 172 Q42 178 20 155 Q0 141 14 118 Z'],
 ['franklin',115,216,.164,'#191822','#40373e','#706171','#38333c',39,[202,292,47,28],35,
  'M9 90 Q-1 64 28 52 Q35 14 75 15 Q101 1 125 9 Q161 -2 181 19 Q201 21 212 45 Q238 74 215 107 Q223 127 195 158 L182 159 C180 184 161 221 143 225 Q115 232 88 205 L55 168 Q29 189 16 158 Q-1 146 7 118 Q-4 108 9 90 Z'],
 ['margulis',117,210,.171,'#37141c','#984333','#d5855c','#2c2336',17,[5,254,57,53],36,
  'M18 113 Q2 95 33 76 Q27 56 58 32 Q68 1 103 14 Q140 -1 162 8 Q199 17 199 46 Q231 54 216 81 Q236 96 221 119 Q239 143 218 159 Q233 190 202 210 Q181 218 171 210 Q140 232 104 199 L81 184 Q77 211 86 226 Q61 217 49 224 Q32 235 21 217 Q-1 221 8 197 Q-3 169 17 157 Q-1 143 18 113 Z'],

 ['anning',108,198,.171,'#101522','#292735','#61565b','#3a2733',52,[12,255,44,56],37,
  'M2 73 Q16 25 76 12 Q118 -2 165 3 Q195 2 214 34 Q236 66 226 115 Q214 158 174 188 Q157 209 130 206 Q98 206 61 188 Q28 193 2 172 L2 147 Q6 119 2 97 Z'],
 ['moho',105,185,.185,'#13121b','#29262c','#61504b','#352938',20,[206,262,61,52],21,
  'M17 83 Q24 51 54 30 Q73 4 116 6 Q154 3 177 28 L186 69 Q209 72 190 101 L194 134 Q200 148 221 144 Q215 161 194 156 Q208 174 194 205 Q172 232 130 217 L99 205 Q79 196 64 169 Q44 177 30 143 Q16 132 26 121 Q7 102 17 83 Z'],
 ['koppen',92,183,.180,'#12121a','#32292c','#635047','#3d3333',25,[14,239,55,54],22,
  'M10 98 Q1 70 28 40 Q54 8 108 7 Q162 4 175 54 L180 77 Q198 90 180 105 L177 128 Q199 146 190 173 Q206 202 197 229 Q212 268 178 291 L170 281 Q135 282 122 240 L116 232 Q106 197 86 186 L49 154 Q24 157 11 128 Q4 109 10 98 Z'],
 ['leavitt',99,201,.173,'#14141d','#352f39','#6e6358','#392e30',50,[15,267,61,48],38,
  'M2 67 Q11 27 41 21 Q60 0 80 5 L147 2 Q185 3 199 30 Q222 45 202 82 L196 105 Q199 124 190 152 Q196 188 171 207 Q148 221 116 202 L86 184 L72 170 Q51 192 28 159 Q8 146 12 119 Q1 108 2 67 Z'],
 ['hubble',103,200,.177,'#261f22','#736051','#ad987e','#57453b',17,[2,238,40,52],39,
  'M14 108 Q8 79 24 49 Q39 18 76 9 Q109 1 141 16 Q164 24 176 54 Q190 78 186 99 L191 119 Q195 129 186 139 L187 161 Q205 196 179 202 Q149 213 116 206 L70 167 Q42 177 25 140 Q15 121 25 113 Z']
].map(([id,cx,cy,ratio,shadow,cloth,edge,vest,drop,swatch,tool,path],i)=>{
 const h=heroById(id),phys=i<6;
 if(h.id!==id||h.newIndex!==i)throw Error('Unexpected scientist atlas position for '+id);
 return Object.freeze({id,cx,cy,ratio,shadow,cloth,edge,vest,drop,swatch,tool,slot:28+i,orient:1,
  atlas:phys?'physics':'discoveries',cell:phys?512:1619/5,cellH:phys?512:971/3,cols:phys?3:5,index:phys?i:i-6,
  outline:contour(path),light:h.color,skirt:['galileo','joliot','franklin','anning','leavitt'].includes(id),
  stock:['dalton','hooke','linnaeus','jenner'].includes(id),seated:id==='hawking'})
});
export const CAST=Object.freeze([...originalCast,...addedCast,...portraitActors]);
const models=new Map(CAST.map(p=>[p.id,p]));
function trace(c,commands){
 c.beginPath();
 for(const [op,...pts] of commands){
  if(op==='M')c.moveTo(...pts);else if(op==='L')c.lineTo(...pts);
  else if(op==='Q')c.quadraticCurveTo(...pts);else if(op==='C')c.bezierCurveTo(...pts);else c.closePath();
 }
}
// Rasterize the matte and the tailored torso once per scientist. These are
// separate transparent layers, never a precomposed portrait or a complete pose.
const layers=new WeakMap();
function layer(sheet,key,w,h,paint){
 if(typeof OffscreenCanvas!=='function'&&!globalThis.document?.createElement)return null;
 let set=layers.get(sheet);
 if(!set){set=new Map();layers.set(sheet,set)}
 if(set.has(key))return set.get(key);
 const surface=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
 surface.width=w;surface.height=h;
 const c=surface.getContext('2d');if(!c)return null;
 c.lineJoin='round';c.lineCap='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 paint(c);set.set(key,surface);
 surface.addEventListener?.('contextrestored',()=>set.delete(key),{once:true});
 return surface
}
function hairAndFace(c,m,sheet){
 const {index:i,outline,cell}=m;
 const cols=m.cols??4,cellH=m.cellH??cell,sx=i%cols*cell,sy=Math.floor(i/cols)*cellH;
 c.save();trace(c,outline);c.lineJoin='round';
 c.lineWidth=8;c.strokeStyle='#140e14a3';c.stroke();
 c.save();c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(sheet,sx,sy,cell,cellH,0,0,cell,cellH);
 c.restore();
 trace(c,outline);c.lineWidth=3;c.strokeStyle='#ffeac164';c.stroke();
 c.restore()
}
function head(c,m,sheet,tilt,bob,flip=1){
 // Only the head and collar use the source image. Each moves around the neck.
 const {slot:i,orient,cx,unit,cell}=m;
 c.save();c.translate(1.15,-99+bob);c.rotate(tilt);
 const scale=m.ratio??unit*.82;
 c.scale(scale*orient*flip,scale);c.translate(-cx,-(m.cy??40/unit));
 const size=m.ratio?256:181;
 const img=layer(sheet,'head'+i,size,size,d=>{d.scale(size/cell,size/cell);hairAndFace(d,m,sheet)});
 if(img){c.imageSmoothingQuality='medium';c.drawImage(img,0,0,cell,cell)}
 else hairAndFace(c,m,sheet);
 c.restore()
}
function brush(c){
 const finish=(f,s,w)=>{if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
 function shape(f,s,w,...pts){
  c.beginPath();c.moveTo(...pts[0]);
  for(let i=1;i<pts.length;i++){
   const p=pts[i];
   if(p.length===2)c.lineTo(...p);else if(p.length===4)c.quadraticCurveTo(...p);else c.bezierCurveTo(...p);
  }
  if(f)c.closePath();finish(f,s,w);
 }
 const blob=(f,...pts)=>shape(f,ink,1.05,...pts);
 const line=(s,w,...pts)=>shape(null,s,w,...pts);
 const oval=(x,y,a,b,f,s=null,w=1,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);finish(f,s,w)};
 function grad(a,b,x0=-12,x1=12,y0=-12,y1=16){
  const fill=c.createLinearGradient(x0,y0,x1,y1);fill.addColorStop(0,a);fill.addColorStop(1,b);return fill
 }
 return {shape,blob,line,oval,grad};
}
// Two-link solve in the sagittal plane. The ankle is planted during the
// support phase, then the knee comes forwards as the other foot takes weight.
function joint(a,b,length,bend){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
 const h=Math.sqrt(Math.max(0,length*length-.25*d*d))*bend/d;
 return [a[0]+dx*.5+h*dy,a[1]+dy*.5-h*dx]
}
export function poseAt(t,walking=false,age=2){
 const stride=walking===true?1:clamp(+walking||0),u=t*12.35;
 const swing=Math.sin(u)*stride,step=Math.cos(u)*stride;
 const ease=v=>v*v*(3-2*v);
 const attack=age<0?0:ease(clamp(age/.113))*ease(clamp((.45-age)/.30));
 const cock=age>=0&&age<.09?Math.sin(Math.PI*age/.09):0;
 const rise=-1.8*Math.abs(step)+attack*1.7,lean=attack*3-cock*1.5;
 const breath=.72*Math.sin(t*3.13)*(1-stride);
 const leg=side=>{
  const lift=Math.max(0,side*step),hip=[-side*6+lean,-54+rise];
  const foot=[-side*(8+attack*3-2*stride)+side*17*swing,-5-10*lift];
  return {hip,knee:joint(hip,foot,25.1,.34+.47*stride+.29*attack),foot,pitch:lift*(.34-side*swing*.42)-.19*Math.max(0,swing*side)}
 };
 const front=leg(1),back=leg(-1);
 const arm=near=>{
  const shoulder=[(near?-14:13)+lean+attack*4.5+swing*1.6,-90+rise+breath];
  const wrist=near?[-13-18*swing-14*attack,-52+rise-5*swing*swing-9*attack+2*breath]:
  [32+3*swing+25*attack-5*cock,-73+rise+3.8*step-11*attack-4*cock+2*breath];
  return {shoulder,elbow:joint(shoulder,wrist,21,near?-.65:-1),wrist}
 };
 return {front,back,near:arm(true),far:arm(false),stride,swing,step,lean,rise,attack,breath,cock}
}
function segment(c,a,b,draw){
 c.save();c.translate(...a);c.rotate(Math.atan2(a[0]-b[0],b[1]-a[1]));
 draw(Math.hypot(a[0]-b[0],a[1]-b[1]));c.restore()
}
function cloth(c,x,w,...colors){
 const g=c.createLinearGradient(x,0,x+w,0);
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function legs(c,B,m,p,near){
 const {blob,line,shape,oval}=B,{hip,knee,foot,pitch}=p;
 const breeches=m.stock||[0,5,10].includes(m.slot),boots=m.slot===9,skirt=m.skirt||[3,11].includes(m.slot),lab=m.id==='fleming'||m.id==='margulis';
 const mid=lab?'#32323a':skirt?'#846b64':breeches?'#cec4b3':boots?'#473835':m.cloth;
 const dark=lab?'#11131c':skirt?'#2a2226':breeches?'#635958':boots?'#1b1719':m.shadow;
 const shine=lab?'#504e55':breeches?'#f5ead6':boots?'#78614b':skirt?'#a68f7e':m.edge;
 c.save();
 segment(c,hip,knee,L=>{
  blob(lab?cloth(c,-8,16,dark,mid,shine,mid,dark):cloth(c,-8,16,m.shadow,m.cloth,m.edge,m.cloth,m.shadow),[-8,-4],[6,-5],[8,L-7,6,L+2],[4,L+5,-5,L+3],[-7,L-5,-8,-4]);
  line('#f3c48954',.65,[-5,-1],[-4,L-5]);
  shape('#120c1580',null,0,[-6,L-9],[5,L-4],[-6,L-6]);
 });
 segment(c,knee,foot,L=>{
  const w=skirt?3.5:breeches?4:6;
  blob(cloth(c,-6,12,dark,mid,shine,mid,dark),[-5,0],[-5,-4,5,-4,5,0],[7,L*.24,w,L-6],[w+.5,L+2],[-w-.7,L+1],[-w,L-4],[-7,L*.36,-5,-3]);
  if(breeches||boots){
   blob(boots?'#9a7b5c':m.cloth,[-6,-3],[6,-3],[6,1],[2,3,-6,1]);
   line('#edbc7ca1',.9,[-5,1],[2,2,5,1]);oval(-3.5,.1,1,1,brass)
  }else if(!skirt){
   line('#d4b59966',.6,[2,1],[3,L-4]);
   line(dark,1.3,[-4,L-4],[2,L-2],[-5,L-1]);
   line('#d8b19069',.8,[-5,L-2],[-2,L-1],[5,L-2])
  }
 });
 c.translate(...foot);c.rotate(pitch);
 blob(cloth(c,-6,17,'#151216','#463630','#251d1d','#56433a'),[-5,-3],[3,-3],[6,.1,10,0],[13,1,12,4],[7,6,1,5],[-6,5],[-6,1]);
 line('#0d0e12',1.5,[-6,4.6],[11.7,4.6]);line('#f5dfba99',.65,[6,1],[9,.4,11,2.2]);
 if(breeches)shape('#634b37',brass,.85,[1,-2],[5,-1],[5,1.6],[1,.9]);
 if(!near){c.globalAlpha=.22;oval(2,1,9,3,'#090c1a')}
 c.restore()
}
// The cloth is built over the moving hips, with a separate hem for long robes.
function tails(c,B,m,p){
 const {shape,blob,line,oval}=B,i=m.slot;
 const skirt=m.skirt||i===3||i===7||i===11,top=-62+p.rise;
 const drop=m.drop??[35,17,16,51,32,34,33,52,28,21,30,44][i];
 const y=top+drop,trail=-p.stride*7-p.attack*4-2*p.swing;
 const width=skirt?25+Math.abs(p.swing)*4:18;
 const left=trail-width,right=width+Math.abs(p.swing)*3;
 const a=i===11?'#241e2b':m.shadow,b=i===11?'#453148':m.cloth,d=i===11?'#6c4e61':m.edge;
 if(skirt){
  blob(cloth(c,left,right-left,a,b,d,b,a,b,d,b,a),[-13,top],[13,top],[16,top+9,right-2,y-17,right,y],[(right+left)*.5,y+7,left,y+1],[left+5,y-18,-16,top+7,-13,top]);
  for(let j=0;j<6;j++){
   const dx=left+3+(right-left-6)*j/5;
   shape(j%2?'#0e0a152e':'#e8c1b322',null,0,[-12+j*4.7,top+1],[dx-2,y-2],[dx+2,y-1]);
  }
  line('#d7ae9877',.9,[left+1,y-2],[-2,y+3,right-1,y-3]);
  if(i===7){
   line('#10121b',1.1,[5,top],[6,y+2]);
   for(let k=0;k<7;k++)oval(5.6,top+5+k*6,1,1.2,'#6b5b4d',ink,.5)
  }
 }else{
  blob(cloth(c,-16,35,a,b,a,b),[-13,top],[15,top],[right,y-4],[9,y-5],[2,top+11],[-2,y-5],[left,y-1],[-15,top+4]);
  blob(cloth(c,left,20,a,b,d,b,a),[-13,top],[-2,top],[0,top+9,-5,y-3],[left+1,y+1],[left+8,y-9,-15,top+8,-13,top]);
  line('#ffcfa663',.85,[left+3,y-1],[-6,y-4],[-2,top+5]);
  shape(b,a,1,[10,top],[15,top],[right,y-4],[12,y-5],[8,top+8]);
  line('#eee0c25a',.85,[12,top+1],[right-2,y-6]);
  if(i===9)line('#b0916d',2.3,[left+3,y-1],[-6,y-4],[6,y-6],[right-1,y-4])
 }
}
// Sample swatches inside the garments, away from background, skin and hair.
// Their weave and highlights stay in place on the torso as it turns.
const fabric=[[264,321,50,38],[267,314,66,41],[32,304,50,55],[261,301,60,49],
 [4,278,70,71],[8,311,64,45],[20,260,54,58],[256,296,69,57],
 [273,307,67,50],[4,340,57,18],[64,299,59,53],[39,319,62,36]];
function fur(c,B,x,y,w,q){
 const {shape,oval}=B;
 const k=w>7?1:.55;
 c.save();c.translate(x,y);c.rotate(q*.31);
 oval(0,0,w+1,6.1*k,'#87664d','#30231f',1);
 for(let j=0;j<3;j++){
  const amt=Math.ceil(w*2.4);
  for(let n=0;n<amt;n++){
   const a=n*2/(amt-1)-1,dx=w*a,angle=Math.sin(n*14.72+j*3.1);
   const base=(5-j*2.1-a*a*1.7)*k,rise=k*(4+3*Math.sin(n*43.23-j*3.8)+j*.95);
   const end=dx+(q*2+angle*.9+a*1.5)*k;
   const shade=[['#423026','#80624f','#573d2c','#c39975'],['#f0cb9b','#73543e','#bd936f','#a88265'],['#9d7955','#deb886','#e9cda8','#bfa689']][j][n%4];
   shape(shade,null,0,[dx-1.6*k,base],[end-.8*k,base-rise*.65,end,base-rise],
    [dx+1.2*k,base-2.2*k,dx+1.5*k,base],[dx,base+k,dx-1.6*k,base]);
  }
 }
 c.restore()
}
function torso(c,B,m,p,sheet){
 c.save();c.translate(p.lean,p.rise-56);c.rotate(.129*p.attack+.032*p.swing-.043*p.cock);
 c.translate(0,56+p.breath*.6);
 const image=layer(sheet,'torso'+m.slot,180,195,d=>{
  d.scale(3,3);d.translate(30,112);jacket(d,brush(d),m,sheet);
 });
 if(image)c.drawImage(image,-30,-112,60,65);
 else jacket(c,B,m,sheet);
 c.restore()
}
function jacket(c,B,m,sheet){
 const {shape,blob,line,oval}=B,i=m.slot,formal=![3,7,9,11].includes(i),stock=[0,5,10].includes(i);
 c.save();
 const coat=cloth(c,-19,37,m.shadow,m.cloth,m.edge,m.cloth,m.shadow);
 const perimeter=[[-13,-55],[-14,-68,-18,-82,-19,-89],[-20,-96,-8,-99,-5,-100],[9,-101,19,-96,18,-86],[20,-76,14,-72,15,-55],[4,-51,-13,-55]];
 blob(coat,...perimeter);
 const [x,y,w,h]=m.swatch??fabric[i];
 c.save();shape(null,null,0,...perimeter);c.clip();c.globalAlpha*=.54;
 c.drawImage(sheet,m.index%(m.cols??4)*m.cell+x,Math.floor(m.index/(m.cols??4))*(m.cellH??m.cell)+y,w,h,-20,-101,40,49);
 c.restore();
 const button=(x,y,gold=true)=>{
  oval(x,y,1.25,1.26,gold?'#885831':'#252128','#100b12',.6);
  oval(x-.12,y-.38,.79,.68,gold?'#ffe7a6':'#b5aa93')
 };
 if(i>=28){periodJacket(c,B,m,button);c.restore();return}
 if(m.swatch){
  tailoredCoat(c,B,m,button);c.restore();return
 }
 if(formal){
  // Waistcoat, cutaway, rolled lapels, shirt, collar and period neckwear.
  blob(cloth(c,-7,18,m.shadow,m.vest,m.cloth),[-9,-96],[11,-96],[12,-58],[7,-52],[-3,-55]);
  shape('#fff1d7',null,0,[-7,-98],[12,-99],[8,-77]);
  shape(m.edge,ink,.68,[-11,-98],[-18,-89],[-11,-88],[-14,-84],[2,-61],[-2,-80]);
  shape(m.cloth,'#0a0911',.8,[-10,-99],[-14,-90],[-8,-89],[-12,-86],[2,-62],[1,-73]);
  shape(m.cloth,'#160e16',.9,[11,-98],[17,-91],[13,-89],[16,-86],[9,-68],[9,-83]);
  line('#fff2d092',.76,[-14,-90],[-9,-89],[-12,-86],[1,-65]);
  line('#fff3d463',.85,[12,-94],[12,-91],[10,-77]);
  if(stock){
   for(let j=0;j<(i===5?5:4);j++){
    const y=-97+j*4.4,x=3+j*.85,r=7-j*.55;
    shape(cloth(c,x-r,r*2,'#a78972',ivory,'#d5bfaa',ivory),'#563c315e',.52,
     [x-4,y],[x+4,y-1],[x+r*.7,y+2,x+r,y+6],[x,y+5,x+2,y+8],[x-r,y+5],[x-3,y+3]);
    line('#fff9e4',.9,[x-3,y+2],[x-r*.6,y+5],[x,y+6]);
   }
  }else if(i===8){
   blob('#231e22',[-4,-97],[4,-95],[12,-97],[12,-90],[5,-93],[-4,-89]);
   oval(4,-94,2.5,2.5,'#66554b',ink,.9)
  }else{
   shape('#15151b',ink,.7,[1,-97],[9,-97],[6,-91],[9,-79],[6,-75],[3,-81],[4,-92]);
   line('#998476',.8,[3,-96],[6,-95],[5,-93],[6,-90]);
  }
  if(i===1){
   for(let j=-12;j<=-3;j+=2.5)line('#d9e6eb45',.38,[j,-78],[j+3,-56]);
   line('#0a0e15',2,[10,-77],[15,-78]);line('#d7cfbc',1,[11,-78],[15,-79])
  }
  if(i===2||i===6){
   for(let j=0;j<5;j++)for(let k=0;k<3;k++){
    const x=-11+3*k,y=-74+j*3;
    line('#d9b79178',.63,[x,y],[x+1,y+1],[x+2,y]);
   }
  }
  for(let n=0;n<3;n++)button(5+n*.3,-70+5.7*n,i!==2&&i!==6&&i!==8);
  if([0,1,5,8,10].includes(i)){
   line('#dab064',.93,[-11,-66],[-5,-53,5,-65]);line('#ffefb7',.45,[-8,-61],[-3,-57,3,-63]);
   oval(-10,-65,1.48,1.48,'#e8bf77','#533a21',.7);
  }
  line('#170f1ae6',2,[-12,-67],[-4,-67]);line('#ede0d264',.82,[-12,-68],[-4,-68]);
 }else{
  const parka=i===9,blouse=i===11;
  line('#120e15',1.2,[4,-96],[6,-79],[5,-54]);
  line('#fff1d560',.72,[3,-95],[5,-77],[4,-55]);
  if(parka){
   for(const x of [-6,12]){blob(m.cloth,[x-5,-73],[x+4,-73],[x+4,-64],[x-5,-64]);line(m.edge,1,[x-5,-71],[x,-69],[x+4,-71])}
   for(let k=0;k<3;k++)line('#d1ae6f',1.8,[1,-82+k*6],[9,-82+k*6]);
   fur(c,B,-11,-94,13,1);fur(c,B,12,-94,12,-1)
  }else{
   for(let j=0;j<6;j++)button(5,-87+5*j,false);
   if(i===7){
    shape('#f4e6cf','#241916',1,[-6,-99],[11,-100],[10,-94],[1,-93]);
    line('#c7b78b',.64,[-10,-94],[-5,-76,1,-73],[10,-82,12,-94]);
    line(brass,1.48,[1,-73],[1,-66]);line(brass,1.3,[-1.2,-71],[3.2,-71]);
   }else if(blouse){
    shape('#c68a6a',null,0,[-5,-98],[12,-97],[6,-84]);
    blob(m.edge,[-6,-99],[5,-85],[-9,-90]);blob(m.edge,[12,-100],[6,-85],[16,-90]);
    line('#f6cfbfaa',.6,[-7,-91],[4,-86]);
   }else{
    shape('#12121b','#6a6263',.8,[-10,-101],[10,-100],[13,-91],[4,-88],[-9,-92]);
    for(let j=0;j<4;j++)line('#aea1a561',.85,[-11,-92+3*j],[4,-88+3*j],[14,-91+3*j]);
    oval(5,-89,2.5,3.3,'#82ceaa',brass,.85);
   }
  }
  if(i!==7){
   blob('#30222a',[-14,-62],[15,-62],[15,-57],[-14,-57]);
   shape('#362733',brass,.9,[1,-61],[8,-61],[8,-57],[1,-57])
  }
 }
 line('#f7e0b059',.82,[14,-69],[15,-55]);
 // A shaped neck joins the lower jaw to the shirt when the actor leans.
 if(i!==0&&i!==5&&i!==10){
  shape(cloth(c,-5,12,'#6f392d','#b07557','#82513e'),null,0,[-5,-106],[7,-106],[6,-98],[3,-96],[-5,-99]);
  if([1,2,8].includes(i)){
   shape('#eee7dc','#2f292a',.5,[-8,-101],[4,-97],[-1,-92]);
   shape('#ede4d4','#2f292a',.5,[5,-97],[10,-101],[10,-93]);
  }
 }
 c.restore()
}
// Details specific to each period. The reference provides the texture and
// neckline, while the lower coat, sleeves and limbs are articulated separately.
function tailoredCoat(c,B,m,button){
 const {shape,line,oval,blob}=B,{id,shadow,edge,vest}=m;
 const shirt=cloth(c,-9,22,'#a69990','#ede0c8','#fffaf2','#bdb1a7');
 const silk=cloth(c,-6,20,shadow,edge,m.cloth,shadow);
 const white=id==='fleming',navy=id==='hess';
 const join=cloth(c,-8,19,'#4f2e27','#b77f65','#db9f7c','#9f6650','#6e4636');
 shape(join,'#2b1717',.64,[-3.6,-104],[7,-104],[9,-95],[4,-87],[-5,-96]);
 const seam=white?'#735f4e':'#0f0e16';
 const edgeLine=white?'#fffcf5':'#ffedcb95';
 const pocket=(x,y,w)=>{
  shape(m.cloth,seam,.65,[x,y],[x+w,y-1],[x+w-.4,y+2],[x+.8,y+3]);
  line(edgeLine,.76,[x,y+.5],[x+w,y-.55])
 };
 const chain=()=>{
  line('#9e7130',1.38,[-12,-66],[-6,-54,6,-66]);
  line('#ffdda1',.64,[-12,-66],[-5,-55,6,-66]);
  oval(-11.5,-66,1.45,1.5,brass,ink,.65)
 };
 if(id==='lehmann'){
  // Closed black blouse, gathered sleeves, high ivory collar.
  blob(shirt,[-9,-101],[2,-96,12,-99],[10,-92],[3,-89,-10,-94]);
  for(let i=0;i<9;i++)line('#75533d80',.56,[-8+2*i,-97+Math.sin(i*.45)],[-7+2*i,-92.5]);
  shape(silk,ink,.7,[-14,-92],[6,-85,15,-94],[14,-88],[6,-79,-15,-88]);
  for(let i=0;i<4;i++)line('#d1b8b83b',.66,[-12+3*i,-86],[-10+3*i,-70],[-7+3*i,-57]);
  line('#140f15',1.8,[5,-89],[6,-56]);
  for(let n=0;n<5;n++)button(6,-86+n*6,false);
  blob('#171821',[-14,-63],[15,-63],[15,-56],[-13,-56]);oval(4,-59,3,2.7,'#393b48','#b6aaa0',.81);
  return
 }
 if(id==='hodgkin'){
  // The pearl strand follows the shallow neckline of the portrait.
  shape(join,null,0,[-9,-98],[3,-101,12,-97],[12,-89],[11,-81,4,-79],[-5,-81,-9,-98]);
  shape(cloth(c,-14,31,shadow,edge,m.cloth,shadow),seam,.86,[-12,-97],[-7,-75,6,-77],[14,-79,14,-97],[18,-90],[12,-65,3,-57],[-5,-80,-17,-84]);
  line('#e8e1ed8e',.7,[-13,-95],[-9,-75,6,-77],[13,-78,14,-93]);
  for(let j=0;j<15;j++){
   const a=j*Math.PI/14,x=2.8-10.6*Math.cos(a),y=-95+14.3*Math.sin(a);
   oval(x,y,1.33,1.49,'#e4d7c4','#5a453a',.53);oval(x-.32,y-.48,.62,.63,'#fffdf4')
  }
  for(let j=0;j<3;j++)button(4,-72+6*j,false);
  line(m.shadow,2.6,[-13,-59],[14,-59]);line('#baa385',.76,[-13,-60],[14,-60]);return
 }
 const lace=id==='young'||id==='boyle'||id==='ingenhousz';
 const lapel=id==='boyle'||id==='kepler'?0:1;
 const low=id==='mcclintock'? -78:navy?-77:-72;
 const vestInk=id==='mcclintock'?shirt:cloth(c,-7,18,shadow,vest,shadow);
 blob(vestInk,[-8,-95],[13,-94],[12,-58],[5,-53],[-4,-55]);
 shape(shirt,'#b2967a64',.4,[-7,-98],[11,-98],[8,low],[2,low-5]);
 if(lapel){
  shape(silk,seam,.9,[-10,-97],[-18,-86],[-10,-86],[-14,-82],[3,-61],[-2,-79]);
  shape(m.cloth,seam,.83,[11,-97],[18,-89],[13,-88],[16,-83],[8,-66],[9,-84]);
  line(edgeLine,.65,[-16,-87],[-10,-86],[-13,-82],[3,-62]);
  line(edgeLine,.67,[12,-96],[17,-89],[12,-88],[15,-83],[10,-72]);
 }else{
  for(const x of [-6,12]){
   line('#372118',2.6,[x,-95],[x-1,-78],[x+1,-55]);
   line('#c7a463',.86,[x,-95],[x-1,-78],[x+1,-55]);
   for(let j=0;j<5;j++)button(x+1,-78+5*j)
  }
 }
 if(m.stock){
  for(let j=0;j<3;j++){
   const y=-99+j*2.65;
   shape(shirt,'#684838',.6,[-8,y-3],[4,y+3,11,y-1],[11,y+3],[6,y+8,-8,y+1])
  }
  if(lace){
   for(let j=0;j<(id==='boyle'?6:4);j++){
    const y=-93+4*j,x=4+.57*j,w=(id==='young'?6:7.5)-j*.45;
    shape(cloth(c,x-w,2*w,'#81736a',ivory,'#d3c3ae',ivory),'#766156',.58,[x-3,y],[x+4,y],[x+w+1,y+4,x+w,y+7],[x+3,y+4,x+2,y+8],[x-w,y+6],[x-2,y+3]);
    line('#fffaef',.9,[x-3,y+1],[x-w*.7,y+4],[x,y+6]);
   }
  }else if(id==='avogadro'){
   blob(shirt,[1,-93],[10,-93],[12,-86],[8,-89],[10,-70],[2,-82],[4,-89]);
  }
 }else if(id==='mcclintock'){
  shape(shirt,seam,.72,[-9,-96],[6,-82],[-1,-83],[-6,-88]);
  shape(shirt,seam,.72,[11,-95],[6,-82],[13,-87]);
  for(let i=0;i<3;i++)button(6,-76+5.6*i,false);
 }else{
  shape(shirt,seam,.52,[-8,-100],[4,-94],[-1,-89]);
  shape(shirt,seam,.52,[4,-94],[11,-100],[12,-89]);
  if(['faraday','fleming','schleiden','maxwell'].includes(id)){
   const w=white?6.4:8;
   blob(cloth(c,-4,16,'#15131d','#463b38','#101118','#3e3633','#131216'),[4-w,-95],[4,-93],[4+w,-96],[6+w,-89],[4,-90],[3-w,-88]);
   oval(4,-92,2.3,2.35,'#211f26','#0b0b15',.76);
   line('#dfceba7b',.53,[3,-93],[4,-94],[5,-93]);
   if(white)shape('#191723',ink,.52,[3,-90],[6,-90],[9,-81],[5,-85],[3,-80]);
  }else{
   const color=id==='lorenz'?'#263d56':navy?'#111522':'#382927';
   blob(color,[1,-94],[8,-94],[6,-90],[8,-79],[6,-74],[3,-80],[4,-90]);
   line('#e2cbad6b',.77,[2,-94],[5,-92],[5,-84]);
   if(id==='lorenz')for(let j=0;j<4;j++)line('#7293b2',.68,[4,-88+3*j],[6,-89+3*j])
  }
 }
 if(navy){
  for(let i=0;i<3;i++)for(const x of [-3,10])button(x,-73+7*i,true);
  for(let i=0;i<4;i++)shape(['#ce5653','#eed499','#659ca5','#e59163'][i],ink,.25,[-11+2*i,-80],[-9+2*i,-80],[-9+2*i,-77],[-11+2*i,-77]);
  for(const x of [-14,12])line('#fbd283',1.8,[x,-95],[x+4,-94]);
 }else if(white){
  for(let j=0;j<3;j++)button(6,-73+j*7,false);
  for(const [x,y] of [[-12,-70],[8,-68]]){
   shape('#cbbbaa','#8d7865',.8,[x,y],[x+7,y-.5],[x+6,y+8],[x+1,y+8]);
   line('#fffbee',.8,[x,y+.7],[x+7,y+.3])
  }
  line('#183752',1.47,[-9,-81],[-8,-75]);line('#b25436',1.25,[-6,-80],[-6,-75]);pocket(-11,-76,7);
 }else{
  if(lapel)for(let j=0;j<3;j++)button(5.4,-70+j*6,m.stock||id==='maxwell');
  pocket(-12,-68,8);
  if(m.stock||id==='faraday'||id==='lechatelier'||id==='schleiden')chain();
  if(id==='bohr'||id==='lorenz')pocket(-11,-80,6);
  if(id==='mcclintock')oval(-8,-83,1.65,2,'#7b9bb6','#d5c3a4',.74);
 }
}

function arms(c,B,m,p,near){
 const {blob,shape,oval,line}=B,{shoulder,elbow,wrist}=near?p.near:p.far,i=m.slot;
 const sleeve=cloth(c,-7,14,m.shadow,m.cloth,m.edge,m.cloth,m.shadow);
 const cuff=m.id==='hess'?'#e2bb6b':m.skirt?m.edge:i===11?m.edge:[0,5,10].includes(i)?'#e1cdb1':i===3||i===7?m.cloth:'#dfd6c8';
 const wide=i===3||i===9||m.id==='galileo'||m.id==='leavitt'||m.id==='fleming'||m.id==='boyle';
 segment(c,shoulder,elbow,L=>{
  const a=wide?9:7;
  blob(sleeve,[-5,L],[-7,L-2,-a-1,6,-a,-1],[-a+1,-8,5,-9,a,-2],[a,7,5,L],[0,L+4,-5,L]);
  line('#ffe7c875',.75,[-a+.7,4],[-a,-4,-3,-5],[2,-7,5,-3]);
  line('#fff2d326',.55,[-a+2,1],[-a+1.8,L*.4,-3.8,L*.73]);
  for(let j=0;j<3;j++)shape('#18131b4d',null,0,[5,L-6-j*1.9],[-3+j,L-7-j*1.45],[5,L-5-j*1.9]);
  shape('#110e1957',null,0,[-5,L-7],[5,L-5],[-4,L-4],[5,L-2],[-4,L]);
  if(m.id==='schrodinger'||m.id==='hubble'){
   for(let x=-5;x<7;x+=3)line('#ffe2a950',.56,[x,0],[x-1,L]);
   for(let j=0;j<L;j+=3)line('#ffd9955c',.65,[-6,j],[6,j-1])
  }
  if(i===2||i===9)oval(-1,L-5,4,5,'#43332b99','#281e1ba8',.54);
  if(m.id==='hess'){
   for(let k=0;k<3;k++)line('#eec478',1.12,[-6.1,k*2],[0,k*2-2.6],[6,k*2]);
   oval(-2,6.7,1.2,1.2,ivory,brass,.7)
  }
  if(i===1||i===3)for(let j=-4;j<=4;j+=3)line('#f5ebdf3f',.58,[j,-3],[j*.82,L-6])
 });
 segment(c,elbow,wrist,L=>{
  blob(sleeve,[-5,0],[-5,-6,5,-5,5,0],[6,4,4.6,L-3],[-4.8,L-2],[-6,5,-5,0]);
  line('#fed8b467',.7,[-4.6,1],[-4.1,L-5]);line('#1c1418aa',.9,[-4,3],[3,1]);
  shape(cuff,ink,.65,[-4.3,L-5],[4.4,L-5],[4,L],[-4,L]);
  blob(m.cloth,[-5.7,L-8],[5.5,L-8],[5,L-3],[-5,L-3]);
  line('#f8dec780',.75,[-4.8,L-3],[4.6,L-3]);oval(-2.9,L-5,1,1,brass,'#38221e',.6);
  if(i===9)fur(c,B,.1,L-2,5,0);
  if(m.id==='hess')for(let k=0;k<3;k++)line('#f1c772',1.1,[-4.9,L-6-k*2.2],[5,L-6-k*2.2]);
  if(i===5||m.id==='leavitt'||m.id==='hooke'||m.id==='jenner'||m.id==='linnaeus'||m.id==='boyle'||m.id==='ingenhousz'||m.id==='kepler')for(let j=-3;j<5;j+=2.5)oval(j,L-.6,1.37,2.2,ivory,'#67432d',.42)
 });
 c.save();c.translate(...wrist);c.rotate(near?.14:-.57);
 const glove=i===9||i===3,skin=glove?'#4d3935':'#ca8867',palm=glove?'#947361':'#f2c298';
 blob(cloth(c,-4,9,glove?'#211821':'#743c2d',skin,palm,skin),[-3,-1],[2,-1],[4,1,4.5,4],[3,7,-2,6],[-4,5,-3,-1]);
 for(let j=0;j<3;j++)line('#563329bf',.6,[-1+j*1.6,4],[-1+j*1.6,5.7]);
 oval(2,1,1.85,3.1,palm,'#422316',.69,-.68);c.restore()
}
function apparatus(c,B,m,p,t){
 const {shape,blob,line,oval,grad}=B,i=m.tool,col=m.light,a=p.attack;
 c.save();c.translate(p.far.wrist[0]+4,p.far.wrist[1]+1);c.rotate(.2*a-.07+.04*p.swing+(p.toolRoll||0));
 // A separate hand tool follows the wrist, including during the release.
 const bronze=cloth(c,-6,12,'#543324','#fbd889','#754123','#f3bb70');
 const pulse=1+.12*Math.sin(t*4+i);
 const core=(x,y,r)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,ivory);g.addColorStop(.44,col);g.addColorStop(1,'#244358');
  oval(x,y,r,r,g,ivory,.65);
 };
 const leaf=(x,y,d)=>{
  shape('#64ae67','#d6f79c',.76,[x,y],[x+7*d,y+1,x+10*d,y-8],[x+d,y-9,x,y]);
  line('#f5ffa5',.6,[x,y],[x+7*d,y-6])
 };
 const beam=(x,y,r)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col+'ad');g.addColorStop(.31,col+'66');g.addColorStop(1,col+'00');
  oval(x,y,r,r,g)
 };
 beam(1,-11,(20+12*a)*pulse);
 if(i>=12){
  const rod=(a,b,w=3)=>{line('#361e16',w+1.6,a,b);line(bronze,w,a,b);line(ivory,.6,a,b)};
  const diamond=(x,y,s)=>{shape(col+'96',ivory,1,[x,y-s],[x+s*.49,y],[x,y+s],[x-s*.49,y]);line(ivory,.8,[x,y-s],[x,y+s])};
  const u=t*3;
  rod([0,3],[0,-10]);
  switch(i){
   case 28: // miniature accretion disk
    oval(0,-14,9,9,'#09021a',col,1.9);
    for(let j=0;j<3;j++)oval(0,-14,13+j*1.3,3+j*.9,null,j===1?ivory:'#ffac6c',.98,-.35);
    core(Math.cos(u)*13,-14-4*Math.cos(u)+Math.sin(u)*3,2);break;
   case 29: // vibrating string between end stops
    rod([-12,-10],[12,-10]);rod([-12,-10],[-12,-23]);rod([12,-10],[12,-23]);
    for(const side of [-1,1])line(side>0?col:ivory,1.6,...Array.from({length:31},(_,j)=>[j*.8-12,-17+side*(5+Math.sin(u))*Math.sin(Math.PI*j/10)]));break;
   case 30: // amplitudes meeting at a vertex
    for(const j of [-1,0,1])line(j===0?ivory:col,1.8,[-11,-9],[0,-18+j*17,12,-20]);
    core(-11,-9,3.2);core(12,-20,3.2);core(0,-17,2.2);break;
   case 31: // gas burner
    rod([0,0],[0,-14],6);oval(0,-4,5,1.6,'#362631',brass);
    shape('#439affdb',ivory,1,[-4,-16],[-4,-23,2+Math.sin(u)*2,-30],[8,-18,4,-15],[0,-13,-4,-16]);
    core(0,-18,3.2);break;
   case 32: // ionic conduction meter
    shape('#164662',brass,1,[-11,-21],[11,-21],[9,-6],[-9,-6]);
    for(const d of [-1,1]){
     rod([d*7,-14],[d*7,-25],2.7);const x=d*4*Math.sin(u);
     oval(x,-14+d*3.6,3.2,3.2,d<0?'#53c9fb':'#f28361',ivory,.7);
     line(ink,.9,[x-2,-14+d*3.6],[x+2,-14+d*3.6]);if(d>0)line(ink,.9,[x,-12.3],[x,-8.6])
    }break;
   case 33: // pair of shared electrons
    for(const s of [-1,1]){oval(6*s,-14,10,10,'#143a457a',brass,1.5);core(s*9,-14,3.4);core(0,-14+s*3,1.9)}break;
   case 34: // luminous detection chamber
    oval(0,-13,11,12,'#382443',brass,1.5);
    for(let k=0;k<5;k++){const a=k*1.65+u*.29;line(k%2?col:ivory,1.2,[0,-13],[10*Math.sin(a),-13+10*Math.cos(a)])}
    core(0,-13,4*pulse);break;
   case 35: // diffraction plate
    shape('#282c4e',brass,1.6,[-11,-26],[11,-26],[11,-4],[-11,-4]);
    for(const d of [-1,1])for(let k=-3;k<=3;k++)oval(2.75*k,-15+2.75*d*k,1.2,1.2,ivory);
    core(0,-15,2.5);break;
   case 36: // endosymbiont model
    oval(0,-13,13,11,'#365843',ivory,1.6);oval(0,-13,10,9,'#183431',col,1);
    for(let j=0;j<3;j++){const t=u*.4+TAU*j/3;oval(Math.cos(t)*6,-13+Math.sin(t)*5,4,1.9,j===0?'#ffb178':col,ivory,.6,t+.4)}
    core(0,-13,2.2);break;
   case 37: // ammonite
    oval(0,-14,11,11,'#ac764e',brass,2);
    line(ivory,1.5,...Array.from({length:70},(_,j)=>[j*.14*Math.cos(j*.22),-14+j*.14*Math.sin(j*.22)]));core(0,-14,2);break;
   case 38: // photographic plate and variable star
    shape('#1a2345',ivory,1,[-11,-24],[11,-24],[11,-5],[-11,-5]);
    for(let j=0;j<9;j++)oval(Math.cos(j*2.3)*8,-14+Math.sin(j*2.5)*7,.75,.75,ivory);
    core(0,-15,4+2*Math.sin(u));break;
   case 39:
    for(let k=0;k<2;k++)line(k===0?col:ivory,1.6,...Array.from({length:55},(_,j)=>[j*.24*Math.cos(j*.12+u*.32+k*Math.PI),-14+j*.21*Math.sin(j*.12+u*.32+k*Math.PI)]));
    core(0,-14,4);break;
   case 12:
    for(const side of [-1,1]){rod([0,-8],[side*6,-11]);rod([side*6,-11],[side*(6+Math.sin(t*18)*.6),-25]);core(side*6,-24,1.85)}
    for(let k=0;k<3;k++)oval(12+k*3,-19,1.5,4+k*1.5,null,col,1);
    break;
   case 13:
    rod([0,-2],[0,-22],8);for(let j=0;j<7;j++)oval(0,-4-j*2.6,7,2.6,'#a35626','#ffce7e',1);
    core(0,-22,5);oval(0,-13,13,7,null,col,1.1,u);break;
   case 14:
    for(let k=0;k<3;k++){oval(0,-14,13,5,null,k===1?brass:ivory,1,k*1.048+u*.3)}
    core(0,-14,3.8);core(Math.cos(u)*12,-14+Math.sin(u)*7,2.3);
    for(let k=0;k<4;k++)line(['#ff5063','#55efff','#778dff','#b461ff'][k],1.6,[13,-13],[24,-25+k*6]);break;
   case 15:
    rod([-7,-3],[7,-3],6);oval(0,-15,10,10,'#f9dc97',bronze,2.5);
    for(let j=0;j<7;j++){const a=j*.52;line(ink,1,[-8*Math.cos(a),-15-8*Math.sin(a)],[-6*Math.cos(a),-15-6*Math.sin(a)])}
    line('#a83222',1.6,[0,-15],[4+3*Math.sin(u),-21]);core(0,-15,1.6);break;
   case 16:
    rod([0,-5],[0,-24]);rod([-12,-19-Math.sin(u)*2],[12,-19+Math.sin(u)*2],1.9);
    for(const d of [-1,1]){let y=-11+d*Math.sin(u)*2;line(ivory,.7,[d*10-5,y],[d*10,y-8],[d*10+5,y]);oval(d*10,y,5,2,bronze,brass);core(d*10,y-2,2.3)}
    core(0,-23,2.6);break;
   case 17:
    oval(0,-5,10,3,bronze,brass);diamond(0,-17,10);diamond(-7,-12,6);diamond(7,-13,7);core(0,-17,3);break;
   case 18:
    oval(0,-3,11,3,bronze,ink);oval(-1,-13,9,10,null,brass,3.4);oval(0,-10,10,2,bronze,ink);
    rod([-4,-26],[5,-16],6);rod([-6,-28],[-2,-24],3);core(5,-13,3);break;
   case 19:
    oval(0,-5,7,4,bronze,brass);line('#bcf16e',2,[0,-4],[-2,-17],[2,-23]);leaf(-1,-8,-1);leaf(0,-12,1);leaf(-1,-16,-1);
    core(2,-23,4);for(let j=0;j<8;j++)oval(2+Math.sin(j*.785)*6,-23+Math.cos(j*.785)*6,1.3,2.1,'#ffde63',null,1,-j*.785);break;
   case 20:
    for(let j=0;j<12;j++){const x=7*Math.sin(j*.51+u),y=-4-j*2;line(brass,1.3,[-x,y],[x,y]);oval(x,y,1.8,1.6,col);oval(-x,y,1.8,1.6,ivory)}
    break;
   case 21:
    oval(0,-14,11,11,'#521d18',brass,1.6);oval(0,-14,8,8,'#b64b22',col,1);
    core(0,-14,5);line(ivory,1.3,[-14,-12],[-7,-12],[-4,-17],[1,-7],[4,-21],[7,-12],[15,-12]);break;
   case 22:
    rod([0,-3],[0,-18]);c.save();c.translate(0,-17);c.rotate(t*4);
    for(let j=0;j<3;j++){c.rotate(TAU/3);rod([0,0],[10,0],1.5);oval(10,0,4,5,'#216885',ivory,1.2);oval(9,1,2,3,col)}
    core(0,0,3);c.restore();break;
   case 23:
    rod([-8,-8],[13,-21],6);rod([5,-16],[13,-21],9);oval(14,-22,3.3,6,'#322264',brass,1.3,-.55);core(14,-22,2.4);
    oval(0,-14,15,5,null,col,.86,-.4);core(-12,-10,2);break;
   case 24:
    for(const d of [-1,1]){rod([d*6,-5],[d*6,-21],1.2);core(d*6,-21,2.5)}
    for(const k of [-1,1]){
     const pts=Array.from({length:25},(_,j)=>[j-12,-12+k*5*Math.sin(.5*j+u)]);
     line(k===1?'#54cbff':'#fb9570',1.5,...pts)
    }break;
   case 25:
    for(const side of [-1,1]){
     const x=6*side;
     shape('#173c53ca',brass,.85,[x-4.6,-20],[x+4.6,-20],[x+4.6,-3],[x-4.6,-3]);
     for(let j=0;j<3;j++){const y=-6-j*5,w=Math.sin(j*2+u)*1.6;
      oval(x+w,y,1.8,1.8,side>0?'#56cbee':'#ffbd47','#fffbdf',.55)}
     rod([x-3,-21],[x+3,-21],1.6)
    }break;
   case 26:
    oval(0,-12,12,10,'#034840',brass,1.2);oval(0,-13,11,9,'#2e8d73','#cefce9',.85);
    for(let j=0;j<15;j++){const a=TAU*j/15;oval(8.5*Math.cos(a),-13+7*Math.sin(a),1.3,.69,ivory,null,0,a+.31)}
    for(let j=0;j<7;j++){const a=TAU*j/7;oval(2.5*Math.cos(a),-13+2.5*Math.sin(a),1.65,1.65,'#d0ffbd')}
    core(0,-13,2.2);break;
   case 27:
    for(const d of [-1,1]){
     shape('#1a7695',brass,1,[d*12,-12],[d*3,-20],[d*2,-8],[d*12,-3]);
     line('#75fffc',1,[d*9,-11],[d*4,-16],[d*4,-10]);
     line(ivory,.9,[d*5,-21],[d*12,-21],[d*9,-24]);
    }
    core(0,-12,3);break;
  }
 }else if(i===0||i===2){
  // A small orrery and a relativistic light clock.
  if(i===0){
   blob(bronze,[-6,0],[-2,-3],[-1,-8],[2,-8],[2,-3],[6,0]);
   oval(0,-13,10,10,'#18243c88','#53331c',2.85);oval(0,-13,10,10,null,brass,1.3);
   oval(0,-13,5,10,null,'#dcad5a',1.1,.63);
   oval(0,-13,12.5,3,null,ivory,.87,-.35);core(0,-13,4);
   const u=t*3.8;oval(11.4*Math.cos(u),-13-3.8*Math.cos(u)+2*Math.sin(u),1.97,1.97,brass,ivory,.55)
  }else{
   for(const s of [-1,1]){
    line('#382124',3,[s*6,0],[s*6,-19]);line(brass,1,[s*6,0],[s*6,-19]);
    shape('#e4c6ff86','#efdcff',.7,[-5,-10+s*8],[5,-10+s*8],[0,-10]);
   }
   for(let j=0;j<2;j++)oval(0,-19*j,8,1.8,bronze,deep,.83);
   oval(0,-10,12,4,null,col,1.1,Math.sin(t*2));core(0,-10+5*Math.sin(t*4),3)
  }
 }else if(i===1){
  blob(bronze,[-5,3],[-4,-5],[-2,-18],[2,-18],[5,3]);
  for(let j=0;j<7;j++)oval(0,-3-j*2,4.5,1.3,'#b75e36','#ffc979',.64);
  oval(0,-18,9,3.5,grad(ivory,'#24485f',0,0,-21,-16),'#102134',1);
  for(const q of [-1,1]){
   const points=[[2*q,-19],[6*q,-24-2*Math.sin(t*17)],[9*q,-21],[13*q,-28+Math.cos(15*t+q)*3]];
   line(col,2.2,...points);line('#ffffff',.72,...points)
  }
 }else if([3,5,8].includes(i)){
  const r=i===8?4:7;
  shape('#e1fcff56','#e7ffff',1.2,[-3,-22],[3,-22],[3,-14],[r+2,-8,r+2,-1,1,-1],[-r-2,-1,-r-2,-8,-3,-14]);
  shape(col,'#e3fff9',.7,[-r,-8],[1,-6,r,-9],[r,-1,-r,-1,-r,-8]);
  line('#ffffff',1.15,[-2,-19],[-2,-14],[-5,-8]);
  oval(0,-21,4.4,1.5,'#9b836d',ivory,.88);core(1,-6,2.6);
  for(let j=0;j<3;j++){
   const u=(j*.33+t*.63)%1;
   oval(2*Math.sin(7*u),-22-u*9,.99-u*.62,.99-u*.62,col,ivory,.42)
  }
 }else if(i===4){
  const v=Math.sin(t*2)*2;
  shape('#68391e',brass,1,[-9,-17],[0,-22],[9,-17],[9,-6],[v,-1],[-9,-6]);
  shape('#ffb451',ivory,.6,[-9,-17],[v,-12],[9,-17],[0,-22]);
  line(brass,1,[v,-12],[v,-1]);core(-3,-10,2.6);
  oval(0,-12,14,4,null,col,1.1,-.53);
 }else if(i===6||i===7){
  if(i===6){
   blob('#643622',[-12,-6],[-2,-2],[11,-7],[13,0],[1,3],[-10,0]);
   shape('#f2dfb2','#815333',.82,[-11,-8],[-3,-7,0,-4],[5,-8,12,-9],[10,-4],[1,0],[-9,-4]);
  }else{
   oval(0,-2,6,2,'#bb813a',brass,.81);
   oval(-3,-13,3,8,'#236847',col,.8,-.37);
   for(let j=0;j<3;j++)core(-4+j,-16+3.2*j,1.5)
  }
  line('#dfd480',1.58,[0,-3],[-2,-11,3,-21]);leaf(0,-9,1);leaf(1,-14,-1);leaf(3,-20,1);
 }else if(i===9||i===10){
  line('#20161a',4.7,[-2,6],[4,-19]);line('#c28246',2.6,[-2,6],[4,-19]);
  if(i===9){
   blob('#9ba6af',[-9,-17],[-2,-23,11,-19],[12,-15],[5,-17],[-9,-15]);
   shape('#94efff',ivory,1,[3,-18],[1,-26],[5,-30],[8,-23]);core(4,-19,2.5);
  }else{
   blob('#2f2833',[-6,-23],[10,-19],[9,-12],[-7,-16]);line('#e8ccae',1,[-6,-22],[10,-18]);
   shape('#ffa344',ivory,.91,[6,-12],[11,-8],[8,-2],[3,-8]);core(7,-8,2.5)
  }
 }else{
  shape('#ebd3a2','#533a36',1,[-11,-3],[-3,-10],[2,-8],[12,-15],[12,-3],[6,0],[-1,-1],[-10,4]);
  for(let j=0;j<3;j++)line('#407898',.8,[-8,-2+2*j],[0,-9+2*j,3,-1+2*j,9,-10+2*j]);
  oval(1,-16,7,7,'#1b6478',brass,1.6);c.save();c.translate(1,-16);c.rotate(.45+.66*Math.sin(t*2));
  shape(ivory,col,.8,[0,-8],[2,1],[0,7],[-2,0]);c.restore()
 }
 if(a>.01){
  c.globalAlpha*=a;
  beam(5,-10,35);core(5,-10,4.2*a);
  for(let n=0;n<7;n++){
   const u=n*2.4+t*2.2,r=12+14*a;
   line(n%2?col:ivory,1.5,[5+Math.cos(u)*r*.53,-10+Math.sin(u)*r*.53],[5+Math.cos(u)*r,-10+Math.sin(u)*r])
  }
 }
 c.restore()
}
// Selection preview, spell rehearsal and every network seat use one human rig.
// The small scientific apparatus is attached to the hand after posing the body.
// Neckwear, lapel cuts and trim stay attached to the chest during a stride.
function periodJacket(c,B,m,button){
 const {shape,line,oval,blob}=B,{id,shadow,edge,vest}=m;
 const linen=cloth(c,-11,24,'#987d62','#e9d6bb','#fff9eb','#d6bea4','#a7917c');
 const silk=cloth(c,-11,24,shadow,m.cloth,edge,m.cloth,shadow);
 const shade='#100e17',rim='#fff1c388';
 const skin=cloth(c,-7,17,'#713d32','#cd896b','#f1bc9a','#a96850');
 const braid=(x,y,w,clr)=>line(clr,.72,[x,y],[x+w,y-1]);
 const fob=()=>{line('#8b582a',1.75,[-11,-69],[-4,-54,5,-67]);line('#f7d58e',.87,[-11,-69],[-4,-56,5,-67]);oval(-11,-69,1.8,1.8,'#c58f40',shade,.56)};
 const bow=(x,y,w,tint)=>{
  const velvet=cloth(c,x-w,2*w,shade,tint,shade,tint,shade);
  blob(velvet,[x-w,y-4],[x,y-1.4],[x+w,y-4.5],[x+w-.5,y+4],[x,y+1.5],[x-w+.5,y+4.5]);
  line('#efdcc182',.7,[x-w+1,y-3],[x,y],[x+w-1,y-3]);oval(x,y,2,2.3,tint,shade,.9);
 };
 const buttons=(x,y,n,sep=5.5,gold=false)=>{for(let j=0;j<n;j++)button(x,y+j*sep,gold)};
 const weave=(tint,x0,y0,x1,y1,d)=>{
  c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();
  for(let x=x0-6;x<x1+7;x+=d)line(tint,.7,[x,y0],[x-4,y1]);
  for(let y=y0-2;y<y1+5;y+=d)line(tint,.7,[x0,y],[x1,y-2]);c.restore()
 };
 const lapels=(lo,wide=0,check=false)=>{
  const left=[[-10,-98],[-17-wide,-89],[-10,-88],[-14-wide,-84],[3,lo],[5,lo-5],[-4,-85]];
  const right=[[10,-98],[17,-90],[13,-88],[17,-85],[7,lo-4],[8,-82]];
  for(const pts of [left,right]){
   shape(silk,shade,.95,...pts);
   if(check){c.save();shape(null,null,0,...pts);c.clip();weave('#eac1889e',-19,-98,18,-57,2.65);c.restore()}
   line(rim,.72,...pts.slice(1,5))
  }
 };
 const front=(base,middle='#ecd9bd')=>{
  shape(central(),shade,.76,[-10,-95],[13,-96],[12,-57],[4,-53],[-7,-57]);
  shape(middle,'#b9987d',.65,[-9,-98],[11,-98],[9,base],[4,base+6],[-2,base-6]);
  function central(){return cloth(c,-6,19,shadow,vest,m.cloth,vest,shadow)}
 };
 const belt=(y=-60)=>{
  shape(shadow,shade,.6,[-13,y-3],[14,y-3],[14,y+3],[-13,y+3]);
  braid(-12,y-2,25,rim);oval(4,y,3.3,2.75,edge,'#e4c9a3',.8);oval(4,y,1.4,1.44,shade)
 };
 shape(skin,shade,.7,[-6,-106],[8,-106],[10,-95],[3,-82],[-7,-94]);
 if(id==='galileo'){
  // A full black scholar's gown with the broad ivory folded collar.
  blob(cloth(c,-15,31,shadow,edge,shadow,m.cloth,shadow),[-13,-97],[12,-97],[17,-58],[-15,-55]);
  for(let k=-2;k<=2;k++){
   const x=3+k*5;line('#a994764d',1.05,[x*.69,-91],[x,-70],[x-1,-55])
  }
  line('#0c0c11',2.3,[5,-84],[5,-54]);buttons(5,-80,5,5.6);
  shape(linen,'#4d3124',1,[-7,-102],[-23,-96],[-16,-92,-16,-82],[0,-91],[5,-88],[20,-84],[18,-95],[9,-101],[2,-95]);
  line('#fff5c4',1.25,[-20,-96],[-14,-86],[1,-95],[18,-89]);return
 }
 if(id==='leavitt'){
  for(let j=-2;j<3;j++)line('#ccb59c5e',1,[-1+j*4,-93],[4+j*3,-80],[2+j*2,-61]);
  line(shadow,2.7,[6,-92],[7,-61]);buttons(7,-87,5,5.3);
  for(let i=0;i<3;i++){
   const y=-100+i*3.5;
   shape(linen,'#a18a6d',.55,[-10,y-2],[3,y+4,12,y],[10,y+4],[3,y+8,-10,y+2]);
   for(let j=0;j<11;j++)oval(-9+j*1.8,y+2+Math.sin(j*.25)*2,.78,.98,ivory,'#735e45',.28)
  }
  oval(6,-88,2.7,2.9,'#784b24','#edce9d',.9);belt(-60);return
 }
 if(id==='anning'){
  shape(skin,shade,.6,[-9,-99],[12,-98],[2,-83]);
  shape(silk,shade,.8,[-19,-90],[-12,-99],[8,-92],[15,-96],[19,-87],[3,-80]);
  line(rim,.8,[-15,-96],[5,-91],[16,-94]);
  for(const d of [-1,1])blob(silk,[6,-92],[4+4*d,-85],[1+11*d,-70],[3+5*d,-74],[4,-84]);
  bow(5,-91,10,'#484150');belt();return
 }
 if(id==='joliot'||id==='franklin'||id==='margulis'){
  const red=id==='margulis',open=id==='franklin',low=open?-74:red?-78:-81;
  shape(red?'#221c30':linen,shade,.7,[-11,-99],[10,-98],[13,-83],[5,-64],[-10,-90]);
  shape(skin,null,0,[-8,-100],[9,-99],[4,low]);
  if(open)lapels(-65,1);
  for(const side of [-1,1]){
   const pts=side<0?[[-8,-99],[-16,-88],[-9,open?-80:-85],[4,low+2]]:[[9,-98],[15,-87],[10,-84],[4,low+2]];
   shape(red?'#392639':linen,red?'#b78b57':'#ad967b',.65,...pts);
   if(red)for(let k=0;k<4;k++)oval(4+side*(4+k*2.2),low-4-k*3.5,.83,.95,k%2?'#cd976f':'#9490af')
  }
  if(red){
   for(const x of [-11,10]){line('#ffc99d75',1,[x,-92],[x*.73,-74],[x*.52,-54]);braid(x-2,-66,6,rim)}
   buttons(4,-69,3,5.3,true);
  }else{
   line(shadow,1.38,[4,low+1],[4,-58]);buttons(4,low+5,3,5.5);
   if(!open)belt(-60);else braid(-12,-72,8,rim)
  }
  return
 }
 if(m.stock){
  front(-81);
  if(id==='linnaeus'||id==='hooke'){
   for(const side of [-1,1]){
    const x=3+side*9;line(shadow,3,[x,-95],[x,-55]);line('#ffde8faa',.8,[x,-95],[x,-55]);
    buttons(x,-84,5,6,true)
   }
  }else lapels(-63);
  const high=id==='dalton';
  for(let j=0;j<(high?5:3);j++){
   const y=-100+j*2.2;
   shape(linen,'#977557',.6,[-9,y-2],[5,y+3,12,y-1],[10,y+3],[1,y+7,-9,y+1])
  }
  if(id==='hooke'){
   for(let k=-3;k<=3;k++){
    const x=3+k*3.35;
    shape(linen,'#907058',.5,[2+k,-94],[x+2,-72],[x-2,-70],[2+k,-85])
   }
  }else{
   for(let j=0;j<(high?2:id==='jenner'?5:4);j++){
    const x=3+j*.6,y=(high?-90:-95)+j*3.7,d=(high?5:id==='jenner'?8.3:6.7)-j*.61;
    shape(linen,'#73553e',.63,[x-4,y],[x+4,y-2],[x+d,y+1,x+d*.66,y+5],[x,y+2,x+1,y+7],[x-d,y+4],[x-4,y+2]);
    line('#fffaf1',.87,[x-3,y],[x-d*.6,y+2],[x,y+4])
   }
  }
  if(id!=='hooke')fob();if(high||id==='jenner')buttons(5,-69,3,6,true);return
 }
 const plaid=id==='schrodinger',open=id==='feynman'||id==='hawking',high=id==='rutherford'||id==='moho';
 const tie=({rutherford:'#4b3140',heisenberg:'#211c29',hubble:'#292029',lewis:'#34211d',koppen:'#282231'})[id]||'#33272c';
 front(open?-73:-79);
 if(open)shape(skin,null,0,[-7,-98],[11,-99],[4,id==='feynman'?-80:-85]);
 lapels(open?-61:high?-64:-65,plaid?1:0,plaid);
 if(high){
  shape(linen,'#92765c',.74,[-8,-101],[4,-95],[12,-101],[11,-94],[4,-89],[-8,-96])
 }else{
  shape(linen,'#8a6a55',.6,[-8,-99],[3,open?-84:-93],[-3,open?-88:-86],[-9,-93]);
  shape(linen,'#8a6a55',.6,[11,-99],[5,open?-83:-93],[12,-87],[13,-93])
 }
 if(id==='arrhenius'||id==='moho'||plaid){
  bow(4,-91,plaid?9:7.8,plaid?'#762d30':'#3a3030');buttons(5,-84,3,5.3);
 }else if(!open){
  blob(tie,[1,-94],[8,-94],[6,-89],[8,-77],[5,-73],[3,-77],[4,-89]);
  line('#efe3c563',.83,[2,-94],[5,-91],[5,-84]);
  if(id==='heisenberg')for(let j=0;j<3;j++)line('#917173',.72,[4,-85+j*3],[6,-86+j*3])
 }else{
  buttons(5,-77,2,4.3);line('#fff8ed',.95,[5,-80],[4,-73])
 }
 if(id==='bunsen'||id==='rutherford'||id==='moho'||id==='koppen')fob();
 buttons(5,-67,2,6);braid(-12,-68,8,rim);
 if(id==='lewis'||id==='feynman'||id==='hubble')braid(-12,-80,8,'#d5b698ad');
 if(id==='hubble'||plaid)weave('#ffdb8640',-12,-69,-1,-56,2.65);
}

// Hawking rests against a cushioned head support. The motorized chair carries
// the seat and screen together. The wheels, head and switch hand move separately.
function drawHawking(c,m,x,y,scale,t,walking,age,face,sheet,channel){
 const B=brush(c),{oval,shape,blob,line,grad}=B;
 const a=poseAt(t,false,age),run=clamp(+walking||0),turn=run?t*8:0;
 const cast=Math.max(a.attack,channel>0?.5+.32*Math.sin(channel*14):0),breathe=.44*Math.sin(t*2.24),susp=.53*run*Math.sin(t*11);
 const steel='#8796a5',black='#0e1019',leather='#2c2630',tire='#111420';
 c.save();c.translate(x,y);c.scale((face===-1?-1:1)*scale,scale);c.lineJoin='round';c.lineCap='round';
 oval(3,1,39,6,'#03051280');
 function rail(A,C,width=3){
  line(black,width+2,A,C);line(steel,width,A,C);line('#c9cecfa1',.76,[A[0]-.46,A[1]],[C[0]-.46,C[1]])
 }
 function wheel(X,Y,r,k){
  c.save();c.translate(X,Y);c.scale(.86,1);
  oval(0,0,r,r,grad('#353b48',black),black,1.6);
  oval(0,0,.78*r,.78*r,'#202431',steel,1.2);oval(0,0,.60*r,.60*r,'#141925','#5f6472',.6);
  c.rotate(turn*k);for(let j=0;j<6;j++){
   c.rotate(TAU/6);line('#9ca5b0',r*.105,[0,0],[0,-r*.73]);
   line('#515765',.78,[-1,0],[-1,-r*.69])
  }
  oval(0,0,.28*r,.28*r,steel,ink,.8);oval(0,0,.15*r,.15*r,black);
  c.restore()
 }
 wheel(-4,-18,17,1);wheel(27,-9,8,2.2);
 c.save();c.translate(0,susp);
 blob(grad('#3e454e','#292e3b'),[-25,-38],[19,-34],[16,-11],[-18,-9]);
 line('#586578',2,[-6,-16],[13,-17]);rail([-21,-35],[-28,-86],3.6);
 blob(grad('#413a42','#130f16'),[-25,-43],[-32,-88],[-31,-95,-24,-93],[-14,-85],[-11,-43]);
 blob(leather,[-29,-84],[-33,-103],[-29,-109,-13,-107],[-9,-86],[-15,-81]);
 line('#9793a6',1,[-31,-99],[-29,-105,-22,-105]);
 rail([6,-34],[28,-10]);blob(black,[19,-11],[42,-10],[41,-7],[20,-8]);
 blob(grad('#453d40','#16131a'),[-24,-50],[15,-50],[20,-42],[11,-37],[-24,-39]);
 for(const side of [1,-1]){
  const X=side*5;
  blob(cloth(c,15+X,16,m.shadow,m.cloth,m.edge,m.cloth,m.shadow),[12+X,-40],[24+X,-43],[32+X,-13],[19+X,-12]);
  blob(grad('#473932','#0b0b10'),[19+X,-17],[29+X,-17],[35+X,-14,36+X,-10],[19+X,-10]);
  line('#a09483',.85,[20+X,-11],[35+X,-11]);
  blob(cloth(c,-12,39,m.shadow,m.cloth,m.edge,m.shadow),[-12,-51],[19+X,-53],[25+X,-49,24+X,-40],[-12,-38]);
  line('#94828b',.8,[0,-45],[20+X,-47],[22+X,-43])
 }
 const upper=poseAt(t,false,2);
 upper.breath=breathe;upper.lean=cast*.68;
 upper.far={shoulder:[12,-90],elbow:[19,-70],wrist:[34+1.9*cast,-70-2*cast]};
 upper.near={shoulder:[-13,-90],elbow:[-16,-67],wrist:[6+cast*3,-69-cast*2]};
 c.save();c.translate(-4,11+breathe);c.rotate(-.018);
 arms(c,B,m,upper,false);torso(c,B,m,upper,sheet);
 c.save();c.translate(0,breathe);head(c,m,sheet,.025*Math.sin(t*2.2)+.044*cast,0);c.restore();
 arms(c,B,m,upper,true);c.restore();
 rail([-23,-57],[-22,-34]);rail([0,-54],[-2,-32]);blob('#16161c',[-26,-55],[8,-56],[12,-53],[10,-50],[-26,-50]);
 line('#736777',1,[-25,-54],[8,-55]);oval(8+2*cast,-56-2*cast,2.6,2.9,black,steel,.8);
 rail([15,-39],[23,-68],2);rail([21,-64],[32,-63],2);
 c.save();c.translate(31,-71);c.rotate(.13);
 blob('#20232c',[-12,-9],[12,-10],[11,10],[-12,9]);
 shape('#170f2a','#a2b1c1',1,[-10,-7],[10,-8],[9,6],[-10,6]);
 line('#c9cfd7',1,[-10,-9],[11,-10]);
 const light=1+cast*.75;
 if(channel>0){
  for(let j=0;j<5;j++)line('#aef3ff',.9,[-8+3*j,-4],[-8+3*j,1+3*Math.sin(j+channel*24)]);
  line('#c9afff',1.5,[-8,4],[-8+16*channel,4])
 }
 oval(0,0,4*light,4*light,'#070619',m.light,1.1);
 oval(0,0,8*light,2*light,null,'#ffbb71',1.1,-.4);
 for(let i=0;i<4;i++)oval(-8+i*2.8,7.6,.66,.66,i?'#818995':m.light);
 c.restore();c.restore();
 rail([-20,-35],[-12,-20],2.5);rail([-13,-25],[17,-17],2);rail([15,-25],[16,-9],1.7);
 wheel(16,-8,7,2.6);wheel(-15,-20,19,1);
 if(cast>.001){
  c.save();c.translate(36+5*cast,-78-3*cast);c.globalAlpha*=cast;
  const g=c.createRadialGradient(0,0,0,0,0,24);g.addColorStop(0,'#fff7eb');g.addColorStop(.35,m.light+'be');g.addColorStop(1,m.light+'00');
  oval(0,0,24,24,g);oval(0,0,7,7,'#0a0820','#cca8ff',1.5);
  for(let j=0;j<3;j++)oval(0,0,13+j*1.9,3+j*.64,null,j===1?'#ffa968':ivory,.9,-.43);c.restore()
 }
 c.restore()
}

export function drawFieldUnit(c,id,x,y,scale,t=0,walking=false,age=2,face=1,images,action=-1,channel=0){
 const m=models.get(id);
 if(m)drawResearcher(c,id,x,y,scale,t,walking,age,face,images[m.atlas],action,channel)
}
export function drawResearcher(c,id,x,y,scale,t=0,walking=false,age=2,face=1,sheet,action=-1,channel=0){
 const m=models.get(id);if(!m||!sheet?.naturalWidth)return;
 if(m.seated){drawHawking(c,m,x,y,scale,t,walking,age,face,sheet,channel);return}
 const B=brush(c),p=motionPose(id,t,walking,age,action,channel);
 c.save();c.translate(x,y);c.scale((face===-1?-1:1)*scale,scale);
 c.lineCap='round';c.lineJoin='round';
 B.oval(0,1,27,5,'#0306146f');
 for(const leg of [p.back,p.front])B.oval(leg.foot[0]+2,1,10,2.2,'#0709199f');
 const skirt=m.skirt||[3,7,11].includes(m.slot);
 if(skirt){
  c.save();c.beginPath();c.rect(-45,m.skirt?m.drop-68:m.slot===11?-23:-14,100,42);c.clip()
 }
 legs(c,B,m,p.back,false);
 legs(c,B,m,p.front,true);
 if(skirt)c.restore();
 tails(c,B,m,p);
 arms(c,B,m,p,false);
 torso(c,B,m,p,sheet);
 arms(c,B,m,p,true);
 c.save();
 c.translate(p.lean+5.2*p.attack+1.38*p.swing-2*p.cock,p.rise+.75*p.breath);
 head(c,m,sheet,.035*p.swing+.045*p.attack-.032*p.cock+.011*Math.sin(t*3)+p.nod,0);
 c.restore();
 apparatus(c,B,m,p,t);
 c.restore()
}
export function drawModelCard(canvas,id,action='walk',t=0,images,bg){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 if(!c?.clearRect)return;
 const s=h/181,walk=action==='walk',attack=action==='attack',u=t%1.4;
 c.save();c.clearRect(0,0,w,h);
 if(bg?.naturalWidth){
  const width=bg.naturalWidth*.44,height=width*h/w;
  c.drawImage(bg,(bg.naturalWidth-width)*.5,(bg.naturalHeight-height)*.5,width,height,0,0,w,h)
 }
 c.fillStyle='#05132573';c.fillRect(0,0,w,h);
 const g=c.createRadialGradient(.48*w,.47*h,.03*h,w/2,h/2,.69*h);
 g.addColorStop(0,'#092d3600');g.addColorStop(1,'#030e1de3');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 const v=walk?Math.sin(t*1.11):0,dir=walk&&Math.cos(t*1.11)<0?-1:1;
 const px=(.5+.21*v)*w-(walk?0:10*s);
 drawFieldUnit(c,id,px,h*.87,s,t,walk?clamp(Math.abs(Math.cos(t*1.11))*2):0,attack?u-.27:2,dir,images);
 c.restore()
}

// Change wrist paths in joint space, leaving the source face, coat and hand tools intact.
function gesture(p,id,age,action,wind,free){
 if(!p.attack)return;
 const shot=CHIPS[id].shot,j=heroById(id).theme,phase=Math.min(1,age/.4);
 const arc=Math.sin(phase*Math.PI),a=p.attack;
 const [angle,sweep,brace]=({
  fall:[-.35,1.8,2],seed:[-.55,1.6,1],arc:[-.22,.3,2],lens:[-.1,-.6,0],
  grid:[.02,-1.5,1],stone:[.48,1.9,0],ray:[0,.08,2],wave:[-.25,1,1],
  flame:[.14,-.5,1],leaf:[-.28,-1.8,0],cell:[-.24,1.3,2],pair:[-.54,.75,2],
  vapor:[-.63,1.2,1],helix:[-.19,1.87,2],spiral:[-.08,-1.3,0],orbit:[-.07,-1.6,2],pulse:[.07,.98,1]
 })[shot]||[0,.5,1];
 const theta=angle+wind*Math.cos(phase*4.1)+sweep*(phase-.45)+Math.cos(j*1.33)*.17+([-.05,-.26,.23,-.79][action]||0)*arc;
 const reach=31+6*arc-3*Math.sin(j*.92+phase*3),r=p.far;
 for(const arm of [r,p.near]){
  const far=arm===r,ang=far?theta:[2.28,1.12,.09][brace]+free*Math.sin(phase*4.8)+.3*Math.cos(j+phase*5)-(action===3?1.1:0);
  const length=far?reach:brace===2?35:28;
  arm.wrist[0]+=a*(arm.shoulder[0]+Math.cos(ang)*length-arm.wrist[0]);
  arm.wrist[1]+=a*(arm.shoulder[1]+Math.sin(ang)*length-arm.wrist[1]);
  arm.elbow=joint(arm.shoulder,arm.wrist,21,far?-.95:-.68)
 }
}
// Cadence, step length, centre of weight at release, windup angle, free arm sweep.
// Authored by hero ID, independently of roster sorting and attack categories.
export const MOTION={
 newton:[.94,1.06,3,-.66,.73],tesla:[1.04,1.09,5,-.23,-.74],einstein:[.89,.91,-1,-.52,.35],curie:[1.08,.78,3,.18,.84],
 mendeleev:[.90,.97,4,-.81,.12],lavoisier:[1.02,.92,1,.52,-.55],darwin:[.85,.86,-2,-.63,-.3],mendel:[.96,.89,2,.33,.61],pasteur:[.94,.94,-1,.16,-.49],
 wegener:[1.07,1.15,6,-.95,.7],hutton:[.93,1.04,5,-.5,-.21],tharp:[1.12,.91,1,.36,.41],
 young:[1.03,.97,1,-.49,-.95],faraday:[1.08,1.04,5,.27,-.8],bohr:[.98,.91,-2,-.18,.73],maxwell:[.91,1.08,4,-.19,-.6],
 boyle:[.93,.94,1,.45,.8],lechatelier:[.87,.87,-1,-.13,-.9],hodgkin:[1.03,.84,2,-.28,.92],avogadro:[1.02,1.1,3,.52,.72],
 schleiden:[.95,.88,3,.62,-.51],ingenhousz:[.97,.98,-1,-.95,.44],mcclintock:[1.07,.88,2,-.8,.64],fleming:[1.05,1.03,5,.34,-.76],
 lehmann:[.96,.88,2,-.47,.58],lorenz:[.9,.92,-1,.66,.7],kepler:[.92,.96,1,-.6,-.72],hess:[1.04,1.13,5,-.74,-.48],
 hawking:[1,0,0,0,0],galileo:[.87,.95,1,-.89,.32],rutherford:[.97,1.07,6,.18,-.92],heisenberg:[1.1,1.05,-2,.4,.25],
 schrodinger:[1.05,.96,-1,-.55,.92],feynman:[1.14,1.15,4,.68,-.8],dalton:[.89,.91,1,-.6,.48],bunsen:[.87,.94,3,.75,.45],
 arrhenius:[.91,.98,5,-.32,.36],lewis:[1.04,1.03,-2,.43,-.72],joliot:[1.06,.85,4,-.64,.85],hooke:[1.03,.94,-2,.55,-.35],
 linnaeus:[.92,.89,1,-.82,.52],jenner:[.98,1.01,2,.4,-.9],franklin:[1.1,.92,4,-.22,.94],margulis:[.95,.82,-2,.61,.71],
 anning:[.94,.88,5,-.98,.53],moho:[.91,1,6,-.88,-.52],koppen:[.86,.9,2,-.69,.29],leavitt:[1.07,.79,-1,-.97,.85],hubble:[1.09,1.12,3,-.44,-.4]
};
export function motionPose(id,t,walking,age,action=-1,channel=0){
 const [tempo,span,recoil,wind,free]=MOTION[id];
 const p=poseAt(t*tempo,walking,age);
 const gate=clamp(channel),charge=Math.sin(Math.min(1,gate*4)*Math.PI*.5),surge=gate**3;
 const lift=charge*Math.sin(gate*5.4),wave=charge*(.65+.35*Math.sin(6*gate));
 const subject=heroById(id).field;
 let right=0,left=0;
 if(charge){
  // Guide the implosion, meet two reagents, raise the shoots or heave the strata.
  if(subject==='물리학'){right=-1.38*charge+1.22*surge;left=1.1*charge-1.68*surge}
  if(subject==='화학'){right=-.42*charge-.38*lift;left=1.68*charge-1.37*surge}
  if(subject==='생명과학'){right=.4*charge-1.75*gate;left=2.35*charge+1.46*gate}
  if(subject==='지구과학'){right=.76*charge-2.17*surge;left=2.3*charge+1.8*surge}
 }
 const shift=clamp((action===3?1.16:1)*recoil*p.attack-2.6*p.cock+(subject==='지구과학'?3.5*lift:-1.4*charge),-5,6);
 const drop=(action===3?3.5:1.9)*p.cock+(subject==='지구과학'?5*wave:1.4*lift)+p.stride*.55*Math.sin(t*tempo*24.7);
 p.lean+=shift;p.rise+=drop;
 p.toolRoll=wind*p.attack*.32+free*p.cock*.25+right*.38;
 p.nod=free*p.attack*.06+.1*lift-.1*surge;
 for(const leg of [p.front,p.back]){
  const s=leg===p.front?1:-1;
  leg.foot[0]+=s*(17*p.swing*(span-1)-charge*3);
  leg.foot[1]-=Math.max(0,s*p.step)*7*(tempo-1);
  leg.hip[0]+=shift;leg.hip[1]+=drop;
  leg.knee=joint(leg.hip,leg.foot,25.1,.34+.47*p.stride+.29*p.attack+.23*wave)
 }
 for(const arm of [p.near,p.far]){
  arm.shoulder[0]+=shift;arm.shoulder[1]+=drop;
  arm.wrist[0]+=shift+(arm===p.near?-(span-1)*p.swing*18:0);
  arm.wrist[1]+=drop;
  if(charge){
   const a=arm===p.far?right:left,r=arm===p.far?34:30;
   arm.wrist[0]+=charge*(arm.shoulder[0]+r*Math.cos(a)-arm.wrist[0]);
   arm.wrist[1]+=charge*(arm.shoulder[1]+r*Math.sin(a)-arm.wrist[1])
  }
  arm.elbow=joint(arm.shoulder,arm.wrist,21,arm===p.near?-.65:-1);
 }
 if(!charge)gesture(p,id,age,action,wind,free);
 return p
}

