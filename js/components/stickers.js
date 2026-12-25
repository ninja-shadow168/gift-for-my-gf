'use strict';

// All characters share the same ink, paper edge, face geometry and palette.
// Only fixed illustration data goes into the SVG templates.
function paintStickers() {
  const gradient = (id, colors, radial=false) => {
    const tag=radial?'radialGradient':'linearGradient';
    const args=radial?'cx=".4" cy=".22" r=".82"':'x1=".18" y1="0" x2=".56" y2="1"';
    return `<${tag} id="${id}" ${args}>${colors.map((c,i)=>
      `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</${tag}>`;
  };
  const defs = `<defs>
    ${gradient('caramel',['#ffdcaa','#eeb787','#cf8e67'],true)}
    ${gradient('vanilla',['#ffffff','#fffdfa','#ffe6e0'],true)}
    ${gradient('blush',['#ff809c','#ffc0bb'],true)}
    ${gradient('jam',['#ff9b9b','#f33d62','#b62445'],true)}
    ${gradient('silk',['#ffe1ed','#ff91af','#c82f58','#ff96ae'])}
    ${gradient('wrap',['#ffe8ec','#ffb9cd','#ec789b'])}
    ${gradient('mint',['#b1d697','#6ea67b','#327766'])}
    ${gradient('tulip',['#fff2e8','#ffabbf','#f15b8d'])}
    ${gradient('rose',['#ff999c','#ee3a5f','#ae153d'])}
    <path id="candy" d="M0 16C-31-3-11-21 0-8C12-21 30-3 0 16Z" fill="url(#jam)" stroke="#9e2742" stroke-width="2"/>
    <g id="satin" fill="url(#silk)" stroke="#ae3757" stroke-width="2.6">
      <path d="M-6 1Q-22 28-43 28L-30 33L-30 46Q-8 33 1 6M6 1Q20 27 40 25L31 34L32 45Q9 33 0 6"/>
      <path d="M0 2C-25-29-45-25-43-7Q-52 29 0 6Q49 28 43-5C46-26 23-28 0 2Z"/>
      <path fill="none" d="M-25-6L-5 3L-21 7M26-6L4 3L24 7"/>
      <path d="M-9 4Q-11-10-1-9Q11-11 10 4Q11 15 0 13Q-11 15-9 4Z"/>
      <path d="M-36-8Q-37-21-22-14M22-14Q36-22 37-8" fill="none" stroke="#fff2dc"/>
    </g>
    <g id="mail" stroke="#a4484f" stroke-width="3.5">
      <rect x="-60" y="-34" width="120" height="79" rx="9" fill="#fff3d9"/>
      <path d="M-56 40L0 0L56 40" fill="#ffe1cc"/>
      <path d="M-58-29Q-1 25 6 11L58-29" fill="#fff9e9"/>
      <use href="#candy" transform="translate(0 8) scale(.95)"/>
    </g>
    <g id="sprig" stroke="#35624a" stroke-width="2">
      <path fill="url(#mint)" d="M0 0Q-4-30 4-54Q32-21 0 0"/>
      <path fill="none" d="M0 0L5-35"/>
    </g>
    <g id="rosebud" stroke="#b71e49" stroke-width="1.65">
      <path fill="url(#rose)" d="M-24-7Q-21-23-6-22Q8-30 18-14Q31-11 25 6Q23 21 8 23Q-11 31-22 16Q-31 2-24-7Z"/>
      <path fill="#ff8093" d="M-15-9Q-7-21 7-13Q21-6 11 8L-7 15Q-23 6-15-9Z"/>
      <path fill="#fa526b" d="M10-4C-4-21-20 3-4 4Q5 5 3-3Q-1-7-5-2Q-1-13 10-4Z"/>
      <path fill="url(#rose)" d="M-23-8Q-4-6 7 16Q22 14 22 5Q10 37-15 16Q-26 10-23-8Z"/>
      <path fill="url(#rose)" d="M20-15Q13-1-3 8Q-16 15-21 8Q-14 27 8 21Q29 11 20-15Z"/>
      <path fill="none" stroke="#ffb1ad" d="M-19-13Q-15-20-8-19M-13 17Q1 21 10 12"/>
    </g>
    <g id="cup" stroke="#d75d7a" stroke-width="1.8">
      <path d="M-11 7Q-17-15 0-30Q14-20 13 4Z" fill="#ff829f"/>
      <path d="M-21-26Q8-19 13 17Q-24 30-21-26Z" fill="url(#tulip)"/>
      <path d="M20-25Q-3-20-10 17Q18 32 20-25Z" fill="url(#tulip)"/>
      <path d="M-16-17Q-15-3-12 0" fill="none" stroke="white" stroke-width="3"/>
    </g>
    <g id="daisy" stroke="#eab388" stroke-width="1">
      ${Array.from({length:6},(_,i)=>`<ellipse cy="-6.6" rx="4.4" ry="6" fill="#fffff5" transform="rotate(${i*60})"/>`).join('')}
      <circle r="4.5" fill="#ffc957"/>
    </g>
    <g id="foot">
      <ellipse rx="24" ry="25" stroke-width="4"/>
      <ellipse cy="5" rx="10" ry="8" fill="#f49192" stroke="none"/>
      <path d="M-9-6v1M0-10v1M9-6v1" stroke="#f49192" stroke-width="5"/>
    </g>
    <g id="twinkle" fill="#ffdc7d" stroke="#fff3de" stroke-width="2">
      <path d="M0-13Q1-3 11 0Q1 2 0 13Q-2 2-11 0Q-2-3 0-13Z"/>
    </g>
  </defs>`;
  document.querySelector('.symbols').insertAdjacentHTML('afterbegin',defs);

  function bouquet() {
    const foliage=[[-83,51,-49],[-66,27,-26],[-28,21,-18],[1,16,-13],[24,20,20],[70,34,25],[84,54,45],[-54,76,-48],[55,77,42]];
    const stems = foliage.map(([x,y,r])=>`<use href="#sprig" transform="translate(${x} ${y}) rotate(${r})"/>`).join('');
    const buds=[
      ['cup',-78,12,-29,.96],['cup',-37,-13,-12,1.04],['cup',33,-15,15,1.03],['cup',77,9,29,.95],
      ['rosebud',1,0,14,1.11],['rosebud',-44,23,-31,1.1],['rosebud',44,23,17,1.14],['cup',0,48,5,1.16],
      ['daisy',-64,-15,-10,.84],['daisy',-96,36,0,.92],['daisy',-74,55,0,1.04],
      ['daisy',-21,17,0,.92],['daisy',20,24,0,.8],['daisy',-25,55,0,1.1],
      ['daisy',92,38,0,.98],['daisy',63,-14,0,.85],['daisy',32,57,0,.93],['daisy',9,-30,0,.78]
    ];
    const flowers=buds.map(([type,x,y,r,size],i)=>`
      <g transform="translate(${x} ${y}) rotate(${r}) scale(${size})">
        <g class="bud" style="--order:${i}"><use href="#${type}"/></g>
      </g>`).join('');
    return `<g class="posy" stroke="#ac516b" stroke-width="2.6">
      <path fill="#ffe1e4" d="M0 130L-117 40L-73-10L-48 2L2-33L42-4L84-10L116 40Z"/>
      ${stems}${flowers}
      <path fill="#ffafc3" d="M-9 111L-38 163L-4 174L39 161L11 110Z"/>
      <path fill="url(#wrap)" d="M-110 25Q-29 46 22 105L7 126L-19 119Q-77 85-110 25Z"/>
      <path fill="url(#wrap)" d="M113 26Q71 90 7 126L-19 118Q9 60 113 26Z"/>
      <path fill="none" stroke="#fff4d1" stroke-width="4" d="M-99 32Q-42 52-14 77M-11 111Q20 58 102 33"/>
      <path fill="none" stroke="#cf587d" d="M-73 66L-16 112M72 66L8 116M-4 133L-14 158M6 134L17 154"/>
      <g class="ribbon"><use href="#satin" transform="translate(0 115) scale(1.27)"/></g>
      <use href="#candy" transform="translate(0 117) scale(.62)"/>
    </g>`;
  }
  function animal(kind, pose) {
    const rabbit=kind==='bunny', hug=pose==='hug', big=pose==='offer';
    const fur=rabbit?'url(#vanilla)':'url(#caramel)';
    const ink=rabbit?'#704344':'#65392e';
    const trim=(d,fill=fur)=>`<path d="${d}" stroke="#fff9ee" stroke-width="12" fill="${fill}"/><path d="${d}" fill="${fill}"/>`;
    const ear=rabbit
      ? trim('M70 100C24 9 81-29 96 76L96 94')+
        '<path d="M78 82Q49 16 71 27Q79 32 87 76Z" stroke="none" fill="url(#blush)"/>'
      : trim('M41 98C-1 41 71 21 85 77L71 94')+
        '<circle cx="55" cy="71" r="14" stroke="#99583f" stroke-width="3" fill="#ffb8a3"/>';
    const ears=[1,-1].map(dir=>`
      <g transform="${dir===1?'':'translate(240) scale(-1 1)'}">
        <g class="ear ear${dir}">${ear}</g>
      </g>`).join('');
    const head=trim('M33 124C38 85 69 62 118 62C171 62 199 87 207 122C225 171 179 189 121 189C57 189 17 172 33 124Z');
    const tuft=rabbit
      ? '<g transform="translate(176 77) rotate(28) scale(.64)"><g class="ribbon"><use href="#satin"/></g></g>'
      : `<g transform="translate(70 83) rotate(-22)">
        <path d="M0 0Q-26-3-26-18Q-18-13-15-23Q1-17 0 0M0 0Q-4-18 13-29Q14-20 23-20Q23-3 0 0" fill="url(#mint)" stroke="#34654c" stroke-width="2.6"/>
        <g fill="url(#jam)" stroke="#a12841" stroke-width="2.4"><circle cx="-9" r="8"/><circle cx="6" cy="-4" r="8"/><circle cx="2" cy="8" r="7"/></g>
        <path d="M-11-2h1M4-6h1" stroke="white" stroke-width="3"/>
      </g>`;
    const eyes=[80,160].map(x=>`
      <g transform="translate(${x} 130)">
        <g class="eye" stroke="none">
          <ellipse rx="9" ry="11.5" fill="#46232b"/><ellipse cy="6" rx="5.6" ry="3.6" fill="#a4624d"/>
          <circle cx="-2.5" cy="-4" r="3.6" fill="white"/><circle cx="3" cy="3" r="1.8" fill="white"/>
        </g>
        <path class="smile-eye" d="M-10 2Q0 -10 10 2" fill="none" stroke-width="5.6"/>
      </g>`).join('');
    const cheeks=[59,181].map(x=>`<g transform="translate(${x} 148)" stroke="none">
      <ellipse class="cheek" rx="18" ry="10.5" fill="url(#blush)"/>
      <path d="M-8 2L-6-2M-1 3L1-2M6 2L8-2" stroke="#ed6a7d" stroke-width="2.4"/>
      <circle cx="-12" cy="-3" r="2.3" fill="#fff5e7"/>
    </g>`).join('');
    const nose=rabbit?'#df6e7b':'#512631';
    const mouth=pose==='kiss'?'<path fill="#f4728c" stroke-width="3" d="M116 141Q133 144 122 149Q134 155 116 156Q109 150 116 141"/>'
      : `<g stroke-width="3.6">
        <path fill="#f78192" d="M111 151Q120 171 129 151L120 146Z"/>
        <path d="M107 148Q112 156 120 146Q128 156 133 148" fill="none"/>
        <path fill="${nose}" stroke="${nose}" d="M114 139Q120 135 126 139Q125 143 120 145Q115 144 114 139Z"/>
      </g>`;
    const face=`<g class="head">${ears}${head}
      <path fill="none" d="M51 109Q58 96 66 94M73 91L77 89" stroke="white" stroke-opacity=".64" stroke-width="5"/>
      ${tuft}${cheeks}${eyes}
      ${rabbit?'':'<ellipse cx="120" cy="148" rx="26" ry="20" stroke="none" fill="#ffe9ca"/>'}
      ${mouth}
    </g>`;
    const body=trim('M85 158Q47 175 59 229Q60 257 120 253Q181 257 181 218Q190 177 155 158Z')+
      '<ellipse cx="120" cy="216" rx="38" ry="34" fill="#fff2df" stroke="none"/>';
    const feet=`<use href="#foot" transform="translate(68 234) rotate(-22)"/><use href="#foot" transform="translate(172 234) rotate(22)"/>`;
    const greeting=`<g class="wave">
      ${trim('M171 209C186 221 207 195 218 175C230 152 201 139 187 161L164 188Z')}
      <ellipse fill="#ffafa6" stroke="none" cx="204" cy="171" rx="8" ry="9"/>
    </g>`;
    const smallArm='<path d="M65 190C42 218 77 241 95 211Q105 194 83 184"/>';
    const accessory={
      mail:'<use href="#mail" transform="translate(120 210) rotate(-7) scale(.91)"/>',
      ball:'<use href="#candy" transform="translate(120 210) rotate(5) scale(2.83)"/>',
      bunch:`<g transform="translate(120 187) scale(.46)">${bouquet()}</g>`,
      offer:`<g transform="translate(120 205) scale(.96)">${bouquet()}</g>`,
    }[pose];
    let paws='';
    if(accessory){
      paws=`${accessory}<g transform="translate(0 ${big?56:pose==='bunch'?13:0})">
        <path d="M58 179C28 194 53 233 83 213C105 196 82 173 66 185Z"/>
        <path class="right-paw" d="M182 179C212 194 187 233 157 213C135 196 158 173 174 185Z"/>
        <path d="M74 206L78 211" stroke-width="2.7"/>
      </g>`;
    }else if(pose==='shy'){
      paws='<path d="M71 203C43 196 57 153 85 161Q111 170 85 198M169 203C197 196 183 153 155 161Q129 170 155 198"/>';
    }else if(hug || pose==='together'){
      paws=smallArm;
    }else {
      paws=(pose==='kiss'?'<path d="M67 204Q52 182 89 157C103 147 125 170 106 185L87 206"/>':smallArm)+greeting;
    }
    return `<g class="pal ${kind} ${pose}" stroke="${ink}" fill="${fur}" stroke-width="4.6">
      <g class="breath">${body}${big?'':feet}${face}${paws}</g>
    </g>`;
  }

  const cuddle=`<g transform="translate(4 30) rotate(11 130 170) scale(.86)">${animal('bear','hug')}</g>
    <g transform="translate(125 4) rotate(-13 110 165) scale(.92)">${animal('bunny','hug')}</g>
    <path d="M128 191Q136 175 157 184Q203 191 202 207Q196 227 166 215L142 207" fill="url(#caramel)" stroke="#65392e" stroke-width="4"/>
    <path d="M222 194Q217 179 197 188Q159 213 161 224Q171 241 199 225L222 212" fill="url(#vanilla)" stroke="#704344" stroke-width="4"/>
    <use href="#candy" transform="translate(163 45) scale(1.5)"/>`;
  // The pair start apart. Each arm pivots from its own shoulder as they meet.
  const together=`
    <g class="giving-bear">
      <g transform="translate(4 30) rotate(11 130 170) scale(.86)">${animal('bear','together')}</g>
    </g>
    <g class="receiving-bunny">
      <g transform="translate(125 4) rotate(-13 110 165) scale(.92)">${animal('bunny','together')}</g>
    </g>
    <g class="gift-flower">
      <path d="M200 215Q211 168 193 141" stroke="#2a6044" stroke-width="9"/>
      <use href="#sprig" transform="translate(204 192) rotate(46) scale(.85)"/>
      <use href="#cup" transform="translate(192 133) rotate(-18) scale(1.3)"/>
    </g>
    <path class="bear-arm" d="M128 191Q136 175 157 184Q203 191 202 207Q196 227 166 215L142 207" fill="url(#caramel)" stroke="#65392e" stroke-width="4"/>
    <path class="bunny-arm" d="M222 194Q217 179 197 188Q159 213 161 224Q171 241 199 225L222 212" fill="url(#vanilla)" stroke="#704344" stroke-width="4"/>
    <g class="tiny-loves">
      <use href="#candy" transform="translate(152 36) rotate(-12) scale(1.26)"/>
      <use href="#candy" transform="translate(105 10) rotate(13) scale(.73)"/>
      <use href="#candy" transform="translate(195 0) rotate(9) scale(.88)"/>
    </g>`;
  const art={
    mail:['bear','mail'], bouquet:['bunny','bunch'], offer:['bear','offer'],
    peek:['bunny','peek'], kisses:['bunny','kiss'], shy:['bear','shy'],
    sweetheart:['bear','ball'], teddy:['bear','wave'], bunny:['bunny','wave']
  };
  document.querySelectorAll('[data-sticker]').forEach(host=>{
    const id=host.dataset.sticker;
    if(id==='together'){
      host.innerHTML=`<svg class="sticker" aria-hidden="true" viewBox="-12 -20 368 292" xmlns="http://www.w3.org/2000/svg">${together}</svg>`;
      return;
    }
    const wide=id==='cuddle', tall=id==='offer';
    const box=wide?'0 0 344 278':tall?'-20 17 280 377':'0 0 240 270';
    const character=wide?cuddle:animal(...art[id]);
    host.innerHTML=`<svg class="sticker" aria-hidden="true" viewBox="${box}" xmlns="http://www.w3.org/2000/svg">
      ${character}
      <g class="glint"><use href="#twinkle" x="20" y="125"/><use href="#twinkle" x="${wide?320:220}" y="82"/></g>
      <g class="float-love"><use href="#candy" transform="translate(${wide?287:198} 40) rotate(15) scale(.77)"/></g>
      <g class="float-love little"><use href="#candy" transform="translate(30 43) rotate(-20) scale(.58)"/></g>
    </svg>`;
  });
}
