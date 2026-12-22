import { L, pageBefore } from '../../lang'
import type { Question, Step } from '../question'

const count = (ask: string, before: string, answer: number, hint: string, praise: string, after?: string): Step => ({ ask, before, answer, hint, praise, after })

/** pp. 133-135. The book lets the class count its own seeds, so these amounts are ours. `each` seeds fill a cup and the bag fills `cups`. */
export const SEEDS = [
  { name: L('බෝංචි', 'Beans'), colour: '#8a2f3d', each: 10, cups: 12, size: 0.17 },
  { name: L('වට්ටක්කා', 'Pumpkin'), colour: '#f1dfa8', each: 15, cups: 8, size: 0.15 },
  { name: L('බණ්ඩක්කා', 'Ladies\' fingers'), colour: '#4c5a44', each: 25, cups: 12, size: 0.11 },
]
export const seedQuestions: Question[] = SEEDS.map(({ name, each, cups }) => ({
  text: L(`${name} බීජ මල්ලේ බීජ කීයක් විතර ඇද්ද?`, `About how many seeds are in the bag of ${name.toLowerCase().replace(/s$/, '')} seeds?`), steps: [
    count(L(`${name} බීජ එක කෝප්පයක් තැටියට දැම්මා. බීජ කීයද?`, `One cup of ${name.toLowerCase().replace(/s$/, '')} seeds was put on the tray. How many seeds are there?`), L('එක කෝප්පයක', 'In one cup'), each, L('බීජ 5 ගොඩවල් වලින් ගණන් කරන්න', 'Count the seeds in lots of 5'), L(`හරි! කෝප්පයක බීජ ${each}යි`, `Correct! There are ${each} seeds in a cup`)),
    count(L('මල්ලේ ඔක්කොම බීජ වලින් මේ වගේ කෝප්ප කීයක් පිරුණද?', 'How many cups like this did all the seeds in the bag fill?'), L('කෝප්ප', 'Cups'), cups, L('මේසේ තියෙන කෝප්ප පේළි ගණන් කරන්න', 'Count the rows of cups on the table'), L(`හරි! කෝප්ප ${cups}යි`, `Correct! ${cups} cups`)),
    count(L('එහෙනම් මල්ලේ බීජ කීයක් විතර තියෙනවද?', 'So, about how many seeds are in the bag?'), `${each} × ${cups} =`, each * cups, L('එක කෝප්පයක බීජ ගණන කෝප්ප ගණනින් ගුණ කරන්න', 'Multiply the number of seeds in one cup by the number of cups'), L(`හරි! එකින් එක ගණන් නොකර ම බීජ ${each * cups}ක් විතර කියලා හෙව්වා`, `Correct! You estimated about ${each * cups} seeds without counting them one by one`)),
    count(L('එක ළමයෙක්ට බීජ 10 ගානේ දුන්නොත්, ළමයි කීදෙනෙක්ට ද?', 'If every student gets 10 seeds, how many students can get them?'), `${each * cups} ÷ 10 =`, (each * cups) / 10, L('10න් බෙදද්දී ඉලක්කම් එක තැනක් දකුණට යනවා', 'When you divide by 10, the digits move one place to the right'), L(`නියමයි! ළමයි ${(each * cups) / 10}කට ඇති`, `Excellent! They are sufficient for ${(each * cups) / 10} students`)),
  ],
}))

export type Sight = 'barrel' | 'paving' | 'roof' | 'lantern' | 'palms' | 'boxes' | 'cars'
/** pp. 136-137 and 149, with the answers of the teacher's guide. */
export const SIGHTS: { id: string; sight: Sight; page: string; label: string; question: Question }[] = [
  {
    id: '1', sight: 'barrel', page: pageBefore('136'), label: L('තෙල් බැරලය', 'Oil barrel'), question: {
      text: L('පිරුණු තෙල් බැරලයකින් කෑන් කීයක් පුරවන්න පුළුවන්ද?', 'How many cans are needed to fill the barrel completely?'), steps: [
        count(L('බැරලයෙන් දැනට කෑන් කීයක් පුරවලා තියෙනවද?', 'How many cans were fully filled from the barrel?'), L('කෑන්', 'Cans'), 4, L('නිල් කෑන් ගණන් කරන්න', 'Count the blue cans'), L('හරි! කෑන් 4යි. තෙල් එක කොටසකින් අඩු වුණා', 'Correct! 4 cans. The oil went down by one part')),
        count(L('ඉතිරි කොටස් 5න් තව කෑන් කීයක් පුරවන්න පුළුවන්ද? එක කොටසකින් කෑන් 4යි', 'How many cans can be filled using the remaining 5 parts of oil? One part fills 4 cans'), '5 × 4 =', 20, L('කොටස් 5ක්, එක කොටසකින් කෑන් 4 ගානේ', '5 parts, with 4 cans for each part'), L('හරි! තව කෑන් 20ක්', 'Correct! 20 more cans')),
        count(L('එහෙනම් සම්පූර්ණ බැරලයෙන් කෑන් කීයද?', 'So, how many cans can be filled using the oil in the whole barrel?'), '4 + 20 =', 24, L('පිරෙව්ව ඒවායි, පුරවන්න පුළුවන් ඒවායි එකතු කරන්න', 'Add the filled ones and the ones that can be filled'), L('නියමයි! කෑන් 24ක් විතර', 'Excellent! About 24 cans')),
      ],
    },
  },
  {
    id: '2', sight: 'paving', page: pageBefore('136'), label: L('මිදුලේ ගල්', 'Ravindu\'s paving blocks'), question: {
      text: L('තණ පිඩැලි අල්ලපු කොටසටත් ගල් අල්ලන්න ගල් කීයක් ඕනද?', 'How many paving blocks are needed to pave the area with grass as well?'), steps: [
        count(L('දැනට අල්ලලා තියෙන තීරුවේ ගල් කීයද? දිගට 10යි, පේළි 3යි', 'How many blocks are in the strip that is paved now? It is 10 long, with 3 rows'), '10 × 3 =', 30, L('10 පේළි තුනක්', 'Three rows of 10'), L('හරි! තීරුවක ගල් 30යි', 'Correct! 30 blocks in a strip')),
        count(L('තණකොළ තීරු කීයක් තියෙනවද?', 'How many strips of grass are there?'), L('තීරු', 'Strips'), 2, L('ගල් තීරුවට උඩිනුත් යටිනුත් බලන්න', 'Look on both sides of the paved strip'), L('හරි! ඒ වගේ ම ලොකු තීරු 2ක්', 'Correct! 2 strips of the same size')),
        count(L('එහෙනම් තව ගල් කීයක් ගන්න ඕනද?', 'So, how many more paving blocks should be bought?'), '30 × 2 =', 60, L('තීරු දෙකට ම 30 ගානේ', '30 for each of the two strips'), L('නියමයි! ගල් 60ක් විතර', 'Excellent! About 60 blocks')),
      ],
    },
  },
  {
    id: '3', sight: 'roof', page: pageBefore('137'), label: L('සූර්ය පැනල', 'Nisam\'s solar panels'), question: {
      text: L('වහලේ පැති දෙකේ ම සූර්ය පැනල කීයක් සවි කරන්න පුළුවන්ද?', 'How many solar panels can be installed on the double pitch roof?'), steps: [
        count(L('වහලේ දිගට පැනල කීයක් තියන්න පුළුවන්ද? වහලේ ඉරි බලන්න', 'How many panels fit along the roof? Look at the lines on the roof'), L('පේළියකට', 'In a row'), 8, L('වහලේ එක පේළියක කොටු ගණන් කරන්න', 'Count the boxes in one row of the roof'), L('හරි! පේළියකට 8යි', 'Correct! 8 in a row')),
        count(L('එක පැත්තක පේළි 2යි. පැත්තකට පැනල කීයද?', 'One side has 2 rows. How many panels are on one side?'), '8 × 2 =', 16, L('8 පේළි දෙකක්', 'Two rows of 8'), L('හරි! එක පැත්තකට 16යි', 'Correct! 16 on one side')),
        count(L('වහලේ පැති දෙකට ම?', 'And on both sides of the roof?'), '16 × 2 =', 32, L('අනික් පැත්තත් මේ වගේ ම ලොකුයි', 'The other side is just as big'), L('නියමයි! පැනල 32ක් විතර', 'Excellent! About 32 panels')),
      ],
    },
  },
  {
    id: '4', sight: 'lantern', page: pageBefore('137'), label: L('රවිගේ වෙසක් කූඩු', 'Ravi\'s lanterns'), question: {
      text: L('රවිගේ අටපට්ටම් කූඩු 4ට රතු සහ කොළ සව් කොළ කීයක් ඕනද?', 'How many red and green tissue papers does Ravi need for his four identical lanterns?'), steps: [
        count(L('එක කූඩුවක කොළ පාට සමචතුරස්‍ර 6යි. කූඩු 4කට කීයද?', 'One lantern has 6 green squares. How many for 4 lanterns?'), '6 × 4 =', 24, L('කූඩු 4ට 6 ගානේ', '6 for each of the 4 lanterns'), L('හරි! කොළ සමචතුරස්‍ර 24යි', 'Correct! 24 green squares')),
        count(L('කොළ පාට සව් කොළයකින් සමචතුරස්‍ර 12ක් කපන්න පුළුවන්. කොළ පාට සව් කොළ කීයද?', '12 squares can be cut from one green tissue paper. How many green tissue papers are needed?'), '24 ÷ 12 =', 2, L('12 කීයක් එකතු වුණාම 24ද?', 'How many 12s make 24?'), L('හරි! කොළ පාට සව් කොළ 2යි', 'Correct! 2 green tissue papers')),
        count(L('එක කූඩුවක රතු පාට ත්‍රිකෝණ 8යි. කූඩු 4කට කීයද?', 'One lantern has 8 red triangles. How many for 4 lanterns?'), '8 × 4 =', 32, L('කූඩු 4ට 8 ගානේ', '8 for each of the 4 lanterns'), L('හරි! රතු ත්‍රිකෝණ 32යි', 'Correct! 32 red triangles')),
        count(L('රතු පාට සව් කොළයකින් ත්‍රිකෝණ 24ක් කපන්න පුළුවන්. රතු පාට සව් කොළ කීයක් ගන්න ඕනද?', '24 triangles can be cut from one red tissue paper. How many red tissue papers should he buy?'), L('සව් කොළ', 'Tissue papers'), 2, L('එකකින් 24යි. 32ට ඒක මදි', 'One gives 24. That is not enough for 32'), L('නියමයි! එකක් මදි නිසා 2ක් ඕන', 'Excellent! One is not enough, so 2 are needed')),
      ],
    },
  },
  {
    id: '5', sight: 'palms', page: pageBefore('137'), label: L('පොල් වත්ත', 'Coconut estate'), question: {
      text: L('කහ කොටුවේ පොල් ගස් 20යි. මුළු වත්තේ ම කීයද?', 'There are 20 trees in the yellow square. How many are in the whole cultivation?'), steps: [
        count(L('වත්තේ දිගට මේ වගේ කහ කොටු කීයක් තියන්න පුළුවන්ද?', 'How many yellow squares like this fit along the estate?'), L('දිගට', 'Along'), 5, L('කහ කොටුව දකුණට තල්ලු කරනවා කියලා හිතන්න', 'Imagine pushing the yellow square to the right'), L('හරි! දිගට කොටු 5යි', 'Correct! 5 squares along')),
        count(L('මුළු වත්තට ම කොටු කීයද? පේළි 3යි', 'How many squares for the whole estate? There are 3 rows'), '5 × 3 =', 15, L('5 පේළි තුනක්', 'Three rows of 5'), L('හරි! කොටු 15යි', 'Correct! 15 squares')),
        count(L('එහෙනම් පොල් ගස් කීයක් විතර ඇද්ද?', 'So, about how many coconut trees are there?'), '20 × 15 =', 300, L('20 × 10 = 200යි, 20 × 5 = 100යි', '20 × 10 = 200 and 20 × 5 = 100'), L('නියමයි! ගස් 300ක් විතර. එකින් එක ගණන් කළේ නැහැ', 'Excellent! About 300 trees, without counting them one by one')),
      ],
    },
  },
  {
    id: '6', sight: 'boxes', page: pageBefore('149'), label: L('කුඩා පෙට්ටි', 'Small boxes'), question: {
      text: L('ලොකු පෙට්ටියට කුඩා පෙට්ටි කීයක් අසුරන්න පුළුවන්ද?', 'How many small boxes can be packed in the large cardboard box?'), steps: [
        count(L('ලොකු පෙට්ටියේ අඩියේ කුඩා පෙට්ටි කීයක් තියන්න පුළුවන්ද? දිගට 2යි, පළලට 2යි', 'How many small boxes fit on the bottom of the large box? 2 along and 2 across'), '2 × 2 =', 4, L('පෙට්ටි 2 පේළි දෙකක්', 'Two rows of 2 boxes'), L('හරි! තට්ටුවක 4යි', 'Correct! 4 in a layer')),
        count(L('උසට තට්ටු 2යි. ඔක්කොම කීයද?', 'It is 2 layers high. How many altogether?'), '4 × 2 =', 8, L('තට්ටු දෙකට ම 4 ගානේ', '4 for each of the two layers'), L('නියමයි! කුඩා පෙට්ටි 8ක්', 'Excellent! 8 small boxes')),
      ],
    },
  },
  {
    id: '7', sight: 'cars', page: pageBefore('149'), label: L('රථ ගාල', 'Car park'), question: {
      text: L('මහල් 6ක රථ ගාලේ වාහන කීයක් නවත්වන්න පුළුවන්ද?', 'What is the maximum number of vehicles that can be parked in this six-storied car park?'), steps: [
        count(L('උඩ ම මහලේ වාහන කීයකට ඉඩ තියෙනවද? පේළියකට 7යි, පේළි 6යි', 'How many vehicles fit on the top floor? There are 6 rows of 7'), '7 × 6 =', 42, L('7 පේළි හයක්', 'Six rows of 7'), L('හරි! එක මහලකට වාහන 42යි', 'Correct! 42 vehicles on a floor')),
        count(L('මහල් 6ටම වාහන කීයද?', 'How many vehicles on all 6 floors?'), '42 × 6 =', 252, L('40 × 6 = 240යි, 2 × 6 = 12යි', '40 × 6 = 240 and 2 × 6 = 12'), L('හරි! වාහන 252ක් විතර', 'Correct! About 252 vehicles')),
        count(L('ඒ සංඛ්‍යාව ආසන්න 10ට වටයමු', 'Round off that number to the nearest 10'), '252 →', 250, L('එකස්ථානයේ 2, 5ට අඩුයි', 'The digit at the ones place is 2, less than 5'), L('හරි! 250', 'Correct! 250')),
        count(L('දැන් 252 ආසන්න 100ට වටයමු', 'Now round off 252 to the nearest 100'), '252 →', 300, L('දහස්ථානයේ ඉලක්කම 5යි. ඒ කියන්නේ උඩට', 'The digit at the tens place is 5, so it goes up'), L('නියමයි! 300', 'Excellent! 300')),
      ],
    },
  },
]
