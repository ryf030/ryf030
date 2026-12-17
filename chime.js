// A blown-glass bell. The shell, striker, cord and paper hang from separate pivots.
window.makeWindChime = function makeWindChime(button) {
  const id = 'furin' + (makeWindChime.serial = (makeWindChime.serial || 0) + 1);
  const paint = key => 'url(#' + id + key + ')';
  const brass = paint('brass');
  const line = (d, stroke, width) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
  const cord = (a,b) => line(`M50 ${a}V${b}`,'#583813',2.2) + line(`M49.7 ${a}V${b}`,'#ffe287',1.27);
  const leaf = (x,y,angle,size,tone) => `
    <g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
      <path d="M0 0C-7-3-7-12 0-21C2-16 10-6 0 0Z" fill="${tone}" stroke="#254a28" stroke-width=".85"/>
      ${line('M0 1Q-2-6 0-16M-.5-7L3-11M-.5-10L-3-13','#e0e579',.92)}
    </g>`;
  const daisy = (x,y,angle,size) => `
    <g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
      ${Array.from({length:9},(_,i)=>`
        <path transform="rotate(${40*i})" d="M0-1C-10-12 6-20 2-5L0-1Z"
          fill="${['#ffed8c','#ffc742','#ffdf66'][i%3]}" stroke="#995917" stroke-width=".68"/>
      `).join('')}
      <circle r="4.5" fill="#b7670f" stroke="#684312" stroke-width=".8"/>
      <circle cx="-.8" cy="-1.1" r="3.3" fill="#ffad18"/>
      ${line('M-3-1L-2-2M0-3H1M1 0H2','#fffcb1',1.2)}
    </g>`;
  button.innerHTML = `<svg id="${id}" viewBox="0 0 100 300" xmlns="http://www.w3.org/2000/svg"
      style="width:100%;height:100%;display:block;overflow:visible;pointer-events:none" aria-hidden="true"
      stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient id="${id}brass">
        <stop stop-color="#88400d"/><stop offset=".18" stop-color="#e18c13"/>
        <stop offset=".34" stop-color="#fff4af"/><stop offset=".48" stop-color="#ffc646"/>
        <stop offset=".8" stop-color="#a3530c"/><stop offset="1" stop-color="#f6cc4b"/>
      </linearGradient>
      <radialGradient id="${id}glass" cx=".46" cy=".42" r=".61">
        <stop stop-color="#e8fff9" stop-opacity=".13"/><stop offset=".53" stop-color="#92f6e2" stop-opacity=".34"/>
        <stop offset=".76" stop-color="#37d2bc" stop-opacity=".52"/><stop offset=".9" stop-color="#00675f" stop-opacity=".8"/>
        <stop offset="1" stop-color="#65e6cd"/>
      </radialGradient>
      <linearGradient id="${id}sky" x2=".23" y2="1">
        <stop stop-color="#dfffee" stop-opacity=".72"/><stop offset=".5" stop-color="#46bbc3" stop-opacity=".22"/>
        <stop offset="1" stop-color="#066456" stop-opacity=".14"/>
      </linearGradient>
      <linearGradient id="${id}paper" x2="1" y2=".2">
        <stop stop-color="#cc9141"/><stop offset=".28" stop-color="#f8df98"/><stop offset=".75" stop-color="#ffface"/>
        <stop offset="1" stop-color="#ffe79e"/>
      </linearGradient>
      <radialGradient id="${id}shine">
        <stop stop-color="#fffde4"/><stop offset=".3" stop-color="#fff998" stop-opacity=".78"/>
        <stop offset="1" stop-color="#ffdd63" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <style>
      #${id} g[data-joint],#${id} g[data-breeze]{transform-box:view-box}
      #${id} [data-breeze="shell"],#${id} [data-joint="shell"]{transform-origin:50px 0px}
      #${id} [data-joint="bell"]{transform-origin:50px 71px}
      #${id} [data-breeze="thread"],#${id} [data-joint="thread"]{transform-origin:50px 145px}
      #${id} [data-breeze="slip"],#${id} [data-joint="slip"]{transform-origin:50px 203px}
      @media (prefers-reduced-motion:no-preference){
        #${id} [data-breeze="shell"]{animation:${id}drift 6.1s ease-in-out infinite}
        #${id} [data-breeze="thread"]{animation:${id}drift 4.7s -1.9s ease-in-out infinite reverse}
        #${id} [data-breeze="slip"]{animation:${id}flutter 4.9s -2.3s ease-in-out infinite}
      }
      @keyframes ${id}drift{0%,100%{transform:rotate(-1.6deg)}47%{transform:rotate(2.1deg)}}
      @keyframes ${id}flutter{
        0%,100%{transform:rotate(-4deg) scaleX(.98)}
        35%{transform:rotate(3deg) scaleX(.84)}
        52%{transform:rotate(1deg) scaleX(.89)}
        76%{transform:rotate(6deg) scaleX(1)}
      }
    </style>
    <g data-breeze="shell"><g data-joint="shell">
      ${cord(0,69)}
      <path d="M50 2Q42 10 50 12Q58 8 50 2M50 60Q41 56 49 49Q58 55 50 60" fill="none" stroke="#704419" stroke-width="2.7"/>
      ${line('M50 2Q43 10 50 12Q57 8 50 2M50 60Q42 56 49 49Q57 55 50 60','#ffeb99',1.35)}
      <path d="M43 69Q42 66 46 65L46 60Q50 56 54 60L54 65Q58 65 57 69Z" fill="${brass}" stroke="#674218" stroke-width="1.4"/>
      <path d="M18 136Q7 124 9 104C11 80 31 68 49 68C76 68 93 85 92 109Q92 127 81 136Q52 149 18 136Z"
        fill="${paint('glass')}" stroke="#0a4a41" stroke-width="2"/>
      <path d="M12 106Q15 72 49 71Q78 70 87 96Q72 88 65 98Q51 91 38 98Q29 91 12 106Z" fill="${paint('sky')}"/>
      <ellipse cx="50" cy="136" rx="32" ry="7.5" fill="#043c3a" fill-opacity=".38" stroke="#0d6656" stroke-width="2"/>
      ${line('M20 135Q48 124 79 135','#9becbd',1.3)}
      <g data-joint="bell">
        ${cord(70,113)}
        <circle cx="50" cy="112" r="3.4" stroke="#623008" stroke-width="1.7" fill="${brass}"/>
        <path d="M37 132C44 128 36 113 50 113C63 113 56 127 63 132Z" stroke="#623008" fill="${brass}" stroke-width="1.5"/>
        ${line('M43 121Q43 116 48 115','#fffcac',1.7)}
        <ellipse cx="50" cy="133" rx="13.5" ry="3.2" fill="#744018" stroke="#f1b738" stroke-width="2.4"/>
        <circle cx="50" cy="137" r="4.2" fill="${brass}" stroke="#653718"/>
        ${cord(140,146)}
        <g data-breeze="thread"><g data-joint="thread">
          ${cord(145,202)}
          <circle cx="50" cy="155" r="4.4" fill="${brass}" stroke="#633607"/>
          <g data-breeze="slip"><g data-joint="slip">
            <path d="M35 197Q53 200 66 196C62 235 80 253 62 288Q48 295 31 291C49 258 31 236 35 197Z"
               fill="${paint('paper')}" stroke="#735019" stroke-width="1.45"/>
            ${line('M37 202C35 233 51 256 35 289M42 287Q52 289 61 284','#ce943e',.87)}
            ${line('M63 200C60 231 76 257 62 283','#ffffd0',1.8)}
            <circle cx="50" cy="204" r="3.1" fill="#6d3d12" stroke="#d59d31" stroke-width="1.3"/>
            ${line('M50 197L50 203','#f2cc67',1.8)}
            ${line('M46 275Q60 257 49 233L46 223','#587239',1.4)}
            ${leaf(51,239,-21,.88,'#96ac37')}${leaf(53,249,25,.9,'#5b932d')}
            ${leaf(53,257,-39,.8,'#39904b')}${leaf(50,267,53,.82,'#8bad2f')}
          </g></g>
        </g></g>
      </g>
      <path d="M10 108Q12 126 21 135Q45 141 80 135Q86 129 89 119C61 133 30 115 10 108Z" fill="#35debd" opacity=".2"/>
      ${line('M17 135C23 147 80 146 84 133','#064842',4.5)}
      ${line('M17 134C24 145 79 145 84 132','#a3ffd1',2.4)}
      ${line('M28 140Q39 143 48 142M73 139L80 136','#fff9cf',1.8)}
      ${line('M14 119Q13 131 32 135M47 70Q33 69 20 82M80 80Q94 94 90 117','#bcffe7',1.7)}
      ${line('M71 79Q86 87 86 102M19 121Q25 131 33 132','#81f8d4',1.4)}
      ${line('M26 127Q51 129 72 101M42 125Q55 122 69 125','#31551c',1.6)}
      ${leaf(57,117,-21,.9,'#578525')}${leaf(71,107,26,.93,'#6aaf3a')}
      ${leaf(61,123,83,.91,'#5b992d')}${leaf(32,127,-61,.65,'#a3c940')}
      ${daisy(70,111,-18,1.09)}${daisy(32,119,14,.73)}
      <path d="M15 101C16 89 26 79 36 77Q41 77 35 82Q23 89 20 101Q17 106 15 101Z" fill="#ffffe6"/>
      ${line('M25 99Q30 87 41 85M83 116L82 119M18 108L19 111','#faffde',2.7)}
      <path d="M57 74Q70 75 78 86L71 82L67 83Q62 78 57 78Z" fill="#e8fff2" opacity=".9"/>
      <circle cx="42" cy="79" r="2.45" fill="#fffde1"/>
      <circle cx="79" cy="91" r="1.5" fill="#fffde1"/>
      <circle data-glint="" cx="42" cy="103" r="57" fill="${paint('shine')}" opacity="0"/>
    </g></g>
  </svg>`;

  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const glint=button.querySelector('[data-glint]');
  const joints=[...button.querySelectorAll('[data-joint]')];
  // Relative to the parent's rotation. The striker lags behind the bowl;
  // the much lighter paper responds to the cord with a faster twist.
  const modes=[[12,1.13,1.17,0],[-16,.68,1.38,32],[14,.86,1.27,81],[-19,.64,1.3,131]];
  let direction=1;
  return function ring() {
    glint.getAnimations().forEach(a=>a.cancel());
    glint.animate([{opacity:0},{opacity:.6,offset:.21},{opacity:0}],{duration:630});
    if(reduced.matches)return;
    direction=-direction;
    joints.forEach((joint,i)=>{
      const [amplitude,period,loss,delay]=modes[i];
      const frames=Array.from({length:97},(_,k)=>{
        const t=k/24;
        const angle=direction*amplitude*Math.sin(t*2*Math.PI/period)*Math.exp(-loss*t);
        const twist=i===3?1-.41*Math.abs(angle)/19:1;
        return {transform:`rotate(${angle}deg) scaleX(${twist})`};
      });
      frames[frames.length-1]={transform:'rotate(0deg) scaleX(1)'};
      joint.getAnimations().forEach(a=>a.cancel());
      joint.animate(frames,{duration:4000,delay});
    });
  };
};
