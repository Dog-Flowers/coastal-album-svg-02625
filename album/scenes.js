// Three original coastal illustrations. Each print has its own byte-driven SVG mask.
const frames = [
  {title:'青屿灯塔',mb:1,sky:['#57bcca','#fce0ae'],art:`
  <circle cx="275" cy="105" r="59" fill="#ffedb7"/>
  <path fill="#fff1cb" d="M0 64h46q15-25 57-13 14-30 61-11l26 18h48l-46 9H0M216 108h58q25-22 48-12 25-21 84-17l14 1v32z"/>
  <path fill="#5d9da2" d="M0 145l70-33 60 8 40 19 120-6 39 10 62-38 29 8v76H0z"/>
  <path fill="#157b84" d="M0 159h420v151H0z"/>
  <path fill="#64c8b7" d="M0 178l172-8 65 3 109-7-170 19 244 7-116 8 70 7-112 6 158 23v74H0z"/>
  <path fill="#fff0c7" d="M160 186l129-5-94 8 118 4-140 4zm80 41 104-5-65 8 98 10-120-4z"/>
  <path fill="#1b4c4a" d="M0 120l33 17 35 5 40 10 38 3 49 28 2 16 32 13-36 17-40-2-37 18L0 265z"/>
  <path fill="#a3ab4b" d="M0 133l80 11 59-4 51 28-66-3-34 17-90-7z"/>
  <path fill="#ffedc9" d="M102 153l11-80h28l9 81z"/><path fill="#cd4a2e" d="M108 103h36l3 19h-42zM104 72l22-18 23 18z"/>
  <path fill="#813a29" d="M129 77h12l9 77h-15z" opacity=".52"/>
  <path fill="#13363c" d="M106 70h40v5h-40zm0 16h40v4h-40zm5-13h6v14h-6zm25 0h5v14h-5zm-10-30h2v13h-2zm-7 91h10v19h-10z"/>
  <path fill="#fff2cc" d="M58 151v-23h37v23z"/><path fill="#de5a35" d="M50 130l13-15h26l13 15z"/>
  <path fill="#214347" d="M0 199l40 7 40 36 58 8 8 16 19 6 14 38H0zM420 253l-40-4-14 23-72 11-39 27h165z"/>
  <path fill="#184136" d="M0 216l46 13 32 40 47 12 15 29H0z"/>`},
  {title:'落日帆影',mb:2,sky:['#dd6448','#ffd784'],art:`
  <circle cx="164" cy="134" r="77" fill="#ffe598"/>
  <path fill="#e98953" d="M0 127l63-20 57 28 47 7 71-19 68-47 32 7 82-32v117H0"/>
  <path fill="#ad4c47" d="M0 111l66 29 87 16 117-29 51-20 43 8 56-25v92H0"/>
  <path fill="#5b3750" d="M0 131l45 4 30 19 77 11 151-25 23-10 31-3 63-23v78H0"/>
  <rect y="172" width="420" height="138" fill="#b45347"/>
  <path fill="#f08e52" d="M0 175h420l-143 8-95 8 208 19-152 9 64 10-173 3 98 20-124 10-80-24 69-26-92-4z"/>
  <path fill="#ffe399" d="M54 173h225l-132 10 98 6-113 7 82 9-120 4 84-6-110-9 100-6zM87 221l127-7-52 10 33 7-107 4 60-8zM120 250l83-5-31 7 26 6-101 4z"/>
  <path fill="#192e42" d="M236 216h105l-18 15h-71zM282 86h4v133h-4z"/>
  <path fill="#ffefd5" d="M280 96v112h-55q43-64 55-112"/>
  <path fill="#eaae70" d="M291 119v88h51z"/><path fill="#aa3537" d="M286 86l27 6-27 5z"/>
  <path fill="#582e44" d="M245 236l89-2-61 8 57 7-66 2 24-7z"/>
  <path fill="#182a3b" d="M0 228q53 29 95 45l110 19 72-8 50-17 93-10v53H0z"/>`},
  {title:'月下群山',mb:7,sky:['#18295f','#b295cf'],art:`
  <circle cx="278" cy="86" r="40" fill="#fff0b9"/>
  <path fill="#e3c3c0" d="M0 150l86-8 82-10 55 1 91-9 106 2v47H0z"/>
  <path fill="#8983b0" d="M0 179l61-58 35 20 62-75 40 46 26-5 53 43 143-79v124H0z"/>
  <path fill="#e5cfdf" d="M117 116l41-50 40 46-17-10 5 19-28-31-6 13-9-5z"/>
  <path fill="#4f5081" d="M0 149l90-57 72 53 32-4 45 31 62-18 119-70v111H0z"/>
  <path fill="#1f355b" d="M0 117l60 17 89 40 57 9 79-9 135-57v102H0z"/>
  <path fill="#6488ae" d="M0 187h420v123H0z"/>
  <path fill="#c0b7cd" d="M146 189h203l-132 10 118 6-81 10 137 8-116 5-72-8 67-12-121-5 81-9z"/>
  <path fill="#233c63" d="M0 202l132-9-88 21 185 13-147 14 137 9-46 21L0 288z"/>
  <path fill="#112641" d="M0 206l96 35 125 32 66-14 133-57v108H0z"/>`}
]
function printScene(f,i){
  let accents=''
  if(i===2){
    for(let j=0;j<44;j++) accents+='<circle fill="#fff" cx="'+(j*89%420)+'" cy="'+(j*j*17%95)+'" r="'+(.5+j%3*.4)+'"/>'
    for(let j=0;j<35;j++) {
      const x=j*47%426, y=209+Math.min(x,420-x)*.36, h=35+j*17%62
      accents+='<path fill="#0c2138" d="M'+x+' '+(y-h)+'l-17 '+(h+20)+'h34z"/>'
    }
  }else{
    accents='<path fill="none" stroke="#253949" stroke-width="3" d="M203 80q9-5 14 2 4-9 13-11m-42 25q8-4 12 2 4-8 10-8m33-39q7-1 10 3 4-8 10-9"/>'
    for(let j=0;j<34;j++) accents+='<path stroke="#ffdda9" opacity=".57" stroke-width="2" d="M'+(j*83%410)+' '+(176+j*31%112)+'h'+(6+j*7%46)+'"/>'
  }
  return `<article data-loaded="0">
  <svg viewBox="0 0 420 310" role="img" aria-label="${f.title}">
   <defs>
    <linearGradient id="sky${i}" x2="0" y2="1"><stop stop-color="${f.sky[0]}"/><stop offset="1" stop-color="${f.sky[1]}"/></linearGradient>
    <g id="art${i}"><rect width="420" height="190" fill="url(#sky${i})"/>${f.art}${accents}</g>
    <mask id="reveal${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="420" height="310">
      <rect width="420" height="310" fill="white" y="310" class="cover"/>
    </mask>
   </defs>
   <use href="#art${i}" opacity=".64" style="filter:saturate(.73)"/>
   <use href="#art${i}" mask="url(#reveal${i})"/>
   <path class="scan" stroke="#ffefb6" stroke-width="3" d="M0 0h420"/>
  </svg>
  <div class="tags"><b><span class="slot">0${i+1}</span>${f.title}</b><small></small></div>
  <span class="quality"></span></article>`
}
document.getElementById('photos').innerHTML=frames.map(printScene).join('')
