// Small pen-and-wash illustrations for the project index, in reading order.
(() => {
  const ink='#374335', pine='#24645a', sea='#65a28c', mint='#b2d5b5',
    olive='#809641', rust='#cb552c', orange='#ec8640', gold='#e6aa40',
    straw='#f6d884', paper='#fff6d6', white='#fffee8', umber='#834723';
  const pen=(d,fill='none',width=1.45,stroke=ink)=>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const wash=(d,color,opacity=.8)=>`<path d="${d}" fill="${color}" opacity="${opacity}" stroke="none"/>`;
  const line=(d,color=ink,width=1)=>pen(d,'none',width,color);
  const dot=(x,y,r,fill,width=1.1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke-width="${width}"/>`;
  const leaf=(x,y,angle,size,color=olive)=>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">`+
    pen('M0 0C-6-3-5-11 0-16Q9-5 0 0Z',color,1.1)+
    wash('M0-1Q-5-7 0-15Q-1-5 0-1',straw,.52)+
    line('M0 2Q-1-5 0-12M0-5L2-8',ink,.8)+'</g>';
  const sprig=(x,y,direction=1)=>
    `<g transform="translate(${x} ${y}) scale(${direction} 1)">`+
    line('M0 0Q6-7 7-15')+leaf(4,-5,66,.66)+leaf(6,-10,-29,.63,sea)+leaf(7,-14,29,.58)+'</g>';
  const check=(x,y)=>`<g transform="translate(${x} ${y})">`+
    line('M0 2L2 5L7-1',pine,2)+line('M11 2L22 1.5M11 5H19',umber,.95)+'</g>';
  const coin=y=>`<g transform="translate(0 ${y})">`+
    pen('M39 0V4C40 9 59 8 59 4V0Z',gold,1.1)+line('M42 3V6M45 4V7M55 4V6',umber,.8)+
    pen('M39 0C39-4 58-5 59 0C59 5 40 4 39 0Z',straw,1.1)+line('M42 0Q44-2 50-2',white,1.5)+'</g>';
  const pan=(x,y,color)=>`<g transform="translate(${x} ${y})">`+
    line('M-10 21L0 0L10 21',ink,1.25)+dot(0,16,5,color)+
    pen('M-11 20Q-1 21 11 20Q8 28 0 28Q-9 28-11 20Z',gold)+
    wash('M-10 21Q-4 26 7 23Q-1 32-10 21',umber,.55)+line('M-7 22L0 22',paper,1.4)+'</g>';

  const art={
    ppt:[
      // An easel, with a pie chart and a column chart.
      sprig(48,55)+
      pen('M28 18L14 56L18 57L32 25L44 57L48 56L36 17Z',gold)+
      pen('M29 13L30 5L34 5L35 13Z',orange)+
      pen('M9 12Q30 10 54 11L55 42L9 43Z',paper)+
      wash('M10 38Q23 42 51 38L52 12H54V41L10 42Z',gold,.4)+
      pen('M7 42L56 41L57 45L7 46Z',orange)+line('M9 43L44 42',straw)+
      pen('M23 17A10 10 0 1 0 33 27L23 27Z',sea,1.2)+
      pen('M25 15Q34 16 35 25H25Z',orange,1.1)+
      pen('M23 27L31 33Q29 36 24 37Z',gold,.9)+line('M16 25Q17 21 20 20',white,1.6)+
      pen('M37 36V29H40V36ZM42 36V24H45V36ZM47 36V19H50V36Z',pine,.8)+
      line('M35 37L51 37',umber),
      // Layout manuscripts and a sharpened pencil.
      pen('M9 20L17 11L49 8L54 48L16 55Z',sea)+
      pen('M7 17L42 9L51 50L15 57Z',straw)+
      pen('M11 8Q26 10 45 9L43 52Q28 50 9 51Z',paper)+
      wash('M10 49L40 47L43 10L45 10L43 51Z',gold,.34)+
      pen('M15 14L39 15V20L15 19Z',pine,.8)+
      pen('M15 23L27 24L26 36L14 35Z',mint,.9)+
      wash('M15 33L19 27L22 31L24 29L26 35L15 34Z',olive)+
      dot(23,27,1.7,gold,.4)+line('M30 25H39M30 29L37 29.5M30 33H36M14 40L33 41M14 44L27 45',umber,1.2)+
      pen('M31 48L33 39L52 12Q55 10 59 16L39 44Z',gold)+
      wash('M37 43L57 15L59 16L39 44Z',rust)+
      pen('M31 48L33 39L39 44Z',paper,1)+wash('M31 48L32 44L35 46Z',ink,1)+
      pen('M49 16L52 12Q56 10 59 16L56 20Z',rust,1)+line('M48 18L54 22',pine,2)+
      line('M36 38L48 21',white,1.3),
      // A checked sheet with a pressed seal.
      sprig(15,55,-1)+
      pen('M13 12Q12 9 16 9L46 7Q49 7 49 10L52 52Q52 55 48 55L18 57Q14 57 14 54Z',pine)+
      pen('M16 14L45 12L48 50L19 52Z',white,1.1)+
      wash('M19 44L46 42L47 49L20 51Z',straw,.55)+
      pen('M22 15L22 8L27 8C27 2 35 2 35 7L39 7L40 14Z',gold)+
      dot(31,7,1.2,ink,.6)+line('M25 11L36 10',paper,1.6)+
      check(20,20)+check(21,29)+check(21,38)+
      pen('M41 45L37 58L42 56L45 60L48 48L54 58L55 54L60 54L53 42Z',rust,1.1)+
      dot(48,41,9.4,gold)+dot(48,41,6.7,rust,.85)+line('M44 41L47 44L52 38',white,1.9),
      // Growth as a young shoot alongside ascending columns.
      dot(18,18,10,straw,0)+wash('M8 19Q16 23 27 14Q27 29 14 27Z',gold,.58)+
      pen('M10 54L10 43L19 42V54ZM24 54L24 35L33 34V54ZM38 54L38 26L47 25V54Z',gold)+
      wash('M25 36L32 35V53H25Z',orange,1)+wash('M39 27L46 26V53H39Z',rust,1)+
      line('M12 45V51M26 37V50M40 29V50',paper,1.25)+
      line('M6 36Q16 31 22 27T34 17Q42 9 51 10',pine,2)+
      leaf(16,30,-54,.9)+leaf(25,25,-19,.91,sea)+leaf(34,17,-20,.77)+leaf(42,11,58,.96)+
      leaf(40,12,116,.79,sea)+sprig(47,54)+line('M6 55Q26 54 54 55',ink,1.4)
    ],
    agent:[
      // The first fault in a trace, under a lens.
      line('M5 42L14 37L21 44L26 39M40 15L48 10L57 18V28',pine,1.65)+
      dot(6,42,2.6,gold)+dot(48,10,3,orange)+dot(57,28,3,sea)+
      pen('M35 39L41 34L58 49Q61 52 57 56Q54 59 50 56Z',rust)+
      line('M43 39L56 52',straw,1.6)+pen('M35 39L41 34L46 39L40 45Z',gold,1.15)+
      dot(26,25,19,pine,1.5)+dot(26,25,15.8,straw)+dot(26,25,14.1,white,.9)+
      wash('M12 24Q21 38 39 21Q42 34 29 38Q15 41 12 24Z',mint)+
      line('M14 29L21 22L29 28L37 19',pine,1.5)+dot(21,22,2.8,sea)+dot(29,28,4,rust)+
      line('M27.5 26.5L30.5 29.5M30.5 26.5L27.5 29.5',white,1.2)+
      line('M16 19Q20 12 28 13',white,2.6)+line('M9 21Q12 10 22 8',mint,1.1),
      // Model report, fountain pen and ink bottle.
      pen('M9 16Q9 11 15 11L46 8Q52 7 52 12L52 16L44 17L42 50Q41 55 36 55L11 56Z',straw)+
      pen('M8 49L10 16Q10 11 15 11L46 8Q42 10 43 14L42 51L14 54Q7 54 8 49Z',paper)+
      pen('M6 48L36 46Q41 46 42 51Q34 49 35 55L11 56Q5 56 6 48Z',gold,1.2)+
      line('M10 50L34 48M9 52L28 51',paper)+
      line('M15 17L35 15',pine,2.5)+line('M15 21L29 20M14 40L29 39M14 43L24 42',umber)+
      pen('M15 36V31L19 31V36ZM22 36L22 28L26 27V35ZM29 35V24L33 24L33 35Z',sea,.8)+
      pen('M36 40C36 27 41 13 56 5Q59 13 55 23L50 25L54 26Q48 34 36 40Z',sea)+
      wash('M36 39Q44 23 56 6Q51 26 36 39Z',pine)+
      line('M33 45Q42 29 53 12',ink,1.4)+line('M41 29L42 22M46 25L51 22M46 19L47 15',mint,1.3)+
      pen('M46 43H54L55 46Q60 48 59 55Q51 58 41 56Q40 47 45 46Z',pine)+
      pen('M44 41H56V45H44Z',gold,1.1)+line('M46 48Q43 50 44 53',paper,1.7),
      // A brass stopwatch and stacked tokens.
      pen('M22 15L21 8H19V4L31 4V8H29V15ZM37 17L43 9L48 14L41 21Z',gold)+
      line('M22 5V7M25 5V7M28 5V7M43 12L46 15',umber,.9)+
      dot(26,33,21,gold,1.55)+dot(26,33,18,pine)+dot(26,33,15.4,paper)+
      wash('M26 33V18Q37 18 40 28Z',orange,.86)+
      line('M26 19V22M40 33H37M26 47V44M12 33H15M16 23L18 25M36 23L34 25M16 43L18 41M36 43L34 41',pine,1.4)+
      line('M19 29L26 33L35 25',ink,2)+dot(26,33,2.1,rust)+
      line('M8 30Q10 18 22 15',paper,1.4)+coin(51)+coin(46)+coin(41),
      // Two judgements on a brass scale.
      pen('M29 49L30 11L34 11L35 49L45 54L44 57L19 57L18 54Z',gold)+
      wash('M32 13L33 48L42 54H32Z',umber,.5)+
      line('M20 54L42 54',umber,1.2)+line('M31 24L30.5 46',paper,1.25)+
      pan(15,21,rust)+pan(49,15,sea)+
      pen('M12 19Q22 19 30 13L35 12Q43 15 51 12V16Q41 18 34 17L30 18Q22 22 12 23Z',gold)+
      line('M15 20Q23 19 29 15M37 14L47 14',paper)+
      dot(32,15,4.2,pine)+dot(32,15,1.6,straw,.6)+
      leaf(31,11,-43,.63)+leaf(33,10,41,.59,sea)
    ],
    study:[
      // A small learning tablet propped against schoolbooks.
      pen('M7 11Q6 7 11 7L39 5Q44 5 44 9L47 49L12 54Q8 54 8 49Z',pine)+
      pen('M10 12L40 10L42 43L12 46Z',paper,1.1)+
      wash('M11 13L39 11L40 19L11 20Z',mint)+
      line('M14 16L24 15',pine,1.6)+dot(36,15,1.6,orange,.6)+
      pen('M16 38L26 21L36 36L26 41Z',gold,1.05)+pen('M26 21L26 41L36 36Z',orange,.95)+
      line('M16 38L26 33L36 36',umber,.85)+dot(25,49,1.7,straw,.7)+
      pen('M31 48L57 46L59 54L32 57Q27 54 31 48Z',rust)+
      pen('M32 50L56 48L57 52L32 55Z',paper,.9)+
      pen('M32 46L33 38L55 37Q61 40 57 45Z',sea)+
      pen('M33 40L54 39L55 43L33 44Z',paper,.9)+
      pen('M47 35L51 13Q54 10 57 14L51 35L48 39Z',orange,1.1)+line('M49 33L53 16',straw,1.3),
      // Reading out loud.
      pen('M5 32Q16 30 31 36Q46 28 58 31L60 53Q44 52 32 58Q21 54 5 55Z',pine)+
      pen('M8 29Q19 27 31 34Q42 27 55 28L56 50Q44 49 32 55Q21 49 8 52Z',paper)+
      wash('M9 48Q23 46 29 51L31 34L34 33L33 51Q46 46 55 47V49L32 54Q21 49 9 51Z',gold,.42)+
      line('M31 34L32 54M13 35Q20 33 26 37M13 39Q19 38 25 41M13 43L21 44M37 37Q42 33 51 33M37 41L51 37M37 45L46 42',umber,1.05)+
      pen('M42 49L47 48L48 58L45 56L42 59Z',rust,.9)+
      pen('M15 16Q15 5 32 5Q48 4 49 15Q50 26 36 26L28 31L29 26Q15 27 15 16Z',sea)+
      line('M19 13Q21 8 30 8',mint,2)+dot(25,15,1.6,ink,0)+dot(39,15,1.6,ink,0)+
      line('M28 18Q32 23 36 18',ink,1.65)+line('M21 18H24M40 18H43',straw,2),
      // A tutor selecting drawing tools.
      line('M20 34L14 24M44 34L51 22M32 30L32 15',pine,1.8)+
      pen('M4 23L8 7L22 20ZM10 19L12 15L16 19Z',gold,1.2)+line('M7 21L8 22M10 21L11 22',umber,.95)+
      pen('M43 23L44 18L53 6Q57 5 59 10L48 22Z',orange,1.2)+line('M47 18L54 9',straw,1.2)+line('M52 9L56 12',pine,1.8)+
      leaf(31,17,-43,.94,sea)+leaf(32,16,41,.96)+
      pen('M15 36Q5 32 7 45Q8 50 16 48M48 35Q58 32 57 44Q56 49 48 48',gold)+
      pen('M12 40Q11 25 27 25L38 25Q53 25 52 42Q52 57 32 57Q11 57 12 40Z',paper)+
      wash('M14 43Q18 54 39 52Q47 51 51 42Q50 56 31 56Q14 55 14 43Z',gold,.58)+
      pen('M17 40Q17 32 27 32L39 32Q48 32 47 42Q46 50 32 49Q16 50 17 40Z',pine,1.2)+
      line('M23 41Q25 36 28 41M36 41Q39 36 41 41',white,2.1)+line('M30 44Q32 46 34 44',straw,1.25),
      // A tabletop mixing desk for tuning an assistant.
      line('M12 28C-1 5 23 5 24 13Q25 17 20 19M44 15Q46 4 54 11Q59 17 53 29',pine,2.2)+
      pen('M7 18L52 14L59 49L57 55L10 58L5 52Z',pine)+
      pen('M8 17L52 14L59 49Q29 53 5 52Z',mint)+
      wash('M7 42L55 39L57 48L7 51Z',sea,.7)+
      line('M12 23L49 20',pine,1.1)+
      pen('M14 27L17 27L18 46L14 46ZM28 26H31L33 45L29 45ZM42 25L45 24L49 44L45 44Z',pine,.8)+
      pen('M10 32L21 31L22 38H11ZM24 37L36 36L37 42L25 43ZM39 27L50 26L51 33L40 34Z',orange,1.15)+
      line('M12 34L19 33M26 39L34 38M41 29L48 28',straw,1.6)+
      pen('M29 19V13H40V18Z',pine,1)+pen('M30 13Q29 4 34 4Q40 4 39 13Z',gold,1.1)+
      line('M32 10Q32 7 34 7',white,1.4)+dot(47,54,1.35,gold,.4)+dot(52,53,1.35,orange,.4)
    ]
  };
  const shadow=wash('M6 56Q21 53 44 54L56 55L53 57L58 58Q38 61 14 59L8 58L13 57Z',umber,.16);
  window.drawStamp=(id,index)=>{
    const drawing=art[id]?.[index];
    return drawing?`<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" fill-rule="evenodd">${shadow}${drawing}</g></svg>`:'';
  };
})();
