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
  text: L(`මල්ලේ ඇති ${name} බීජ ගණන නිමානය කරන්න`, `About how many seeds are in the bag of ${name.toLowerCase().replace(/s$/, '')} seeds?`), steps: [
    count(L(`${name} බීජ එක් කෝප්පයක් තැටියට දමා ඇත. එහි ඇති බීජ ගණන කීය ද?`, `One cup of ${name.toLowerCase().replace(/s$/, '')} seeds was put on the tray. How many seeds are there?`), L('එක් කෝප්පයක', 'In one cup'), each, L('බීජ 5 බැගින් වූ ගොඩවල් ගණන් කරන්න', 'Count the seeds in lots of 5'), L(`නිවැරදියි! එක් කෝප්පයක බීජ ${each}කි`, `Correct! There are ${each} seeds in a cup`)),
    count(L('මල්ලේ ඇති බීජ සියල්ලෙන් පිරවූ කෝප්ප ගණන කීය ද?', 'How many cups like this did all the seeds in the bag fill?'), L('කෝප්ප', 'Cups'), cups, L('මේසයේ ඇති කෝප්ප පේළි ගණන් කරන්න', 'Count the rows of cups on the table'), L(`නිවැරදියි! කෝප්ප ${cups}කි`, `Correct! ${cups} cups`)),
    count(L('ඒ අනුව, මල්ලේ ඇති බීජ ගණන ආසන්න වශයෙන් කීය ද?', 'So, about how many seeds are in the bag?'), `${each} × ${cups} =`, each * cups, L('එක කෝප්පයක බීජ ගණන කෝප්ප ගණනින් ගුණ කරන්න', 'Multiply the number of seeds in one cup by the number of cups'), L(`නිවැරදියි! එකින් එක ගණන් නොකර, බීජ ගණන ${each * cups}ක් පමණ වන බව නිමානය කර ඇත`, `Correct! You estimated about ${each * cups} seeds without counting them one by one`)),
    count(L('එක් ළමයෙකුට බීජ 10 බැගින් දෙන විට, බීජ ලබා දිය හැකි ළමයි ගණන කීය ද?', 'If every student gets 10 seeds, how many students can get them?'), `${each * cups} ÷ 10 =`, (each * cups) / 10, L('10න් බෙදන විට ඉලක්කම් එක් ස්ථානයක් දකුණට ගමන් කරයි', 'When you divide by 10, the digits move one place to the right'), L(`ඉතා හොඳයි! බීජ ළමයි ${(each * cups) / 10}කට ප්‍රමාණවත් ය`, `Excellent! They are sufficient for ${(each * cups) / 10} students`)),
  ],
}))

export type Sight = 'barrel' | 'paving' | 'roof' | 'lantern' | 'palms' | 'boxes' | 'cars'
/** pp. 136-137 and 149, with the answers of the teacher's guide. */
export const SIGHTS: { id: string; sight: Sight; page: string; label: string; question: Question }[] = [
  {
    id: '1', sight: 'barrel', page: pageBefore('136'), label: L('තෙල් බැරලය', 'Oil barrel'), question: {
      text: L('පිරුණු තෙල් බැරලයකින් පිරවිය හැකි කෑන් ගණන නිමානය කරන්න', 'How many cans are needed to fill the barrel completely?'), steps: [
        count(L('බැරලයෙන් දැනට පුරවා ඇති කෑන් ගණන කීය ද?', 'How many cans were fully filled from the barrel?'), L('කෑන්', 'Cans'), 4, L('නිල් කෑන් ගණන් කරන්න', 'Count the blue cans'), L('නිවැරදියි! කෑන් 4කි. ඒ සඳහා බැරලයේ තෙල්වලින් එක් කොටසක් වැය වී ඇත', 'Correct! 4 cans. The oil went down by one part')),
        count(L('එක් කොටසකින් කෑන් 4ක් පිරවිය හැකි ය. ඉතිරි කොටස් 5න් පිරවිය හැකි කෑන් ගණන කීය ද?', 'How many cans can be filled using the remaining 5 parts of oil? One part fills 4 cans'), '5 × 4 =', 20, L('කොටස් 5කි. එක් කොටසකින් කෑන් 4 බැගිනි', '5 parts, with 4 cans for each part'), L('නිවැරදියි! තවත් කෑන් 20කි', 'Correct! 20 more cans')),
        count(L('ඒ අනුව, සම්පූර්ණ බැරලයෙන් පිරවිය හැකි කෑන් ගණන කීය ද?', 'So, how many cans can be filled using the oil in the whole barrel?'), '4 + 20 =', 24, L('පුරවා ඇති කෑන් ගණන සහ තවත් පිරවිය හැකි කෑන් ගණන එකතු කරන්න', 'Add the filled ones and the ones that can be filled'), L('ඉතා හොඳයි! කෑන් 24ක් පමණ වේ', 'Excellent! About 24 cans')),
      ],
    },
  },
  {
    id: '2', sight: 'paving', page: pageBefore('136'), label: L('මිදුලේ ගල්', 'Ravindu\'s paving blocks'), question: {
      text: L('තණකොළ ඇති කොටසේ ද ගල් ඇතිරීමට අවශ්‍ය ගල් ගණන නිමානය කරන්න', 'How many paving blocks are needed to pave the area with grass as well?'), steps: [
        count(L('දැනට ගල් අතුරා ඇති තීරුවේ, ගල් 10 බැගින් පේළි 3ක් ඇත. එම තීරුවේ ගල් ගණන කීය ද?', 'How many blocks are in the strip that is paved now? It is 10 long, with 3 rows'), '10 × 3 =', 30, L('10 බැගින් පේළි තුනකි', 'Three rows of 10'), L('නිවැරදියි! එක් තීරුවක ගල් 30කි', 'Correct! 30 blocks in a strip')),
        count(L('ඒ හා සමාන තණකොළ තීරු කීයක් තිබේ ද?', 'How many strips of grass are there?'), L('තීරු', 'Strips'), 2, L('ගල් අතුරා ඇති තීරුවට ඉහළින් සහ පහළින් බලන්න', 'Look on both sides of the paved strip'), L('නිවැරදියි! සමාන තීරු 2කි', 'Correct! 2 strips of the same size')),
        count(L('ඒ අනුව, තවත් මිල දී ගත යුතු ගල් ගණන කීය ද?', 'So, how many more paving blocks should be bought?'), '30 × 2 =', 60, L('තීරු දෙකට ගල් 30 බැගිනි', '30 for each of the two strips'), L('ඉතා හොඳයි! ගල් 60ක් පමණ වේ', 'Excellent! About 60 blocks')),
      ],
    },
  },
  {
    id: '3', sight: 'roof', page: pageBefore('137'), label: L('සූර්ය පැනල', 'Nisam\'s solar panels'), question: {
      text: L('වහලයේ පැති දෙකේ ම සවි කළ හැකි සූර්‍ය පැනල ගණන නිමානය කරන්න', 'How many solar panels can be installed on the double pitch roof?'), steps: [
        count(L('වහලයේ එක් පේළියක තැබිය හැකි පැනල ගණන කීය ද? වහලයේ ඇති ඉරි බලන්න', 'How many panels fit along the roof? Look at the lines on the roof'), L('එක් පේළියක', 'In a row'), 8, L('වහලයේ එක් පේළියක ඇති කොටු ගණන් කරන්න', 'Count the boxes in one row of the roof'), L('නිවැරදියි! එක් පේළියක පැනල 8කි', 'Correct! 8 in a row')),
        count(L('වහලයේ එක් පැත්තක පේළි 2ක් ඇත. එක් පැත්තක තැබිය හැකි පැනල ගණන කීය ද?', 'One side has 2 rows. How many panels are on one side?'), '8 × 2 =', 16, L('8 බැගින් පේළි දෙකකි', 'Two rows of 8'), L('නිවැරදියි! එක් පැත්තක පැනල 16කි', 'Correct! 16 on one side')),
        count(L('වහලයේ පැති දෙකේ ම තැබිය හැකි පැනල ගණන කීය ද?', 'And on both sides of the roof?'), '16 × 2 =', 32, L('අනෙක් පැත්ත ද මෙම පැත්තට සමාන ය', 'The other side is just as big'), L('ඉතා හොඳයි! පැනල 32ක් පමණ වේ', 'Excellent! About 32 panels')),
      ],
    },
  },
  {
    id: '4', sight: 'lantern', page: pageBefore('137'), label: L('රවිගේ වෙසක් කූඩු', 'Ravi\'s lanterns'), question: {
      text: L('රවි අටපට්ටම් කූඩු 4ක් සාදයි. ඒ සඳහා අවශ්‍ය රතු සහ කොළ පාට සව් කොළ ගණන නිමානය කරන්න', 'How many red and green tissue papers does Ravi need for his four identical lanterns?'), steps: [
        count(L('එක් කූඩුවක කොළ පාට සමචතුරස්‍ර 6ක් ඇත. කූඩු 4ක් සඳහා අවශ්‍ය සමචතුරස්‍ර ගණන කීය ද?', 'One lantern has 6 green squares. How many for 4 lanterns?'), '6 × 4 =', 24, L('කූඩු 4කට 6 බැගිනි', '6 for each of the 4 lanterns'), L('නිවැරදියි! කොළ පාට සමචතුරස්‍ර 24කි', 'Correct! 24 green squares')),
        count(L('එක් කොළ පාට සව් කොළයකින් සමචතුරස්‍ර 12ක් කැපිය හැකි ය. අවශ්‍ය කොළ පාට සව් කොළ ගණන කීය ද?', '12 squares can be cut from one green tissue paper. How many green tissue papers are needed?'), '24 ÷ 12 =', 2, L('24 තුළ 12 ඒවා කීයක් තිබේ ද?', 'How many 12s make 24?'), L('නිවැරදියි! කොළ පාට සව් කොළ 2කි', 'Correct! 2 green tissue papers')),
        count(L('එක් කූඩුවක රතු පාට ත්‍රිකෝණ 8ක් ඇත. කූඩු 4ක් සඳහා අවශ්‍ය ත්‍රිකෝණ ගණන කීය ද?', 'One lantern has 8 red triangles. How many for 4 lanterns?'), '8 × 4 =', 32, L('කූඩු 4කට 8 බැගිනි', '8 for each of the 4 lanterns'), L('නිවැරදියි! රතු පාට ත්‍රිකෝණ 32කි', 'Correct! 32 red triangles')),
        count(L('එක් රතු පාට සව් කොළයකින් ත්‍රිකෝණ 24ක් කැපිය හැකි ය. මිල දී ගත යුතු රතු පාට සව් කොළ ගණන කීය ද?', '24 triangles can be cut from one red tissue paper. How many red tissue papers should he buy?'), L('සව් කොළ', 'Tissue papers'), 2, L('එක් සව් කොළයකින් ත්‍රිකෝණ 24ක් ලැබේ. එය 32කට ප්‍රමාණවත් නොවේ', 'One gives 24. That is not enough for 32'), L('ඉතා හොඳයි! එකක් ප්‍රමාණවත් නොවන බැවින් 2ක් අවශ්‍ය වේ', 'Excellent! One is not enough, so 2 are needed')),
      ],
    },
  },
  {
    id: '5', sight: 'palms', page: pageBefore('137'), label: L('පොල් වත්ත', 'Coconut estate'), question: {
      text: L('කහ කොටුවේ පොල් ගස් 20ක් ඇත. මුළු වත්තේ ඇති පොල් ගස් ගණන නිමානය කරන්න', 'There are 20 trees in the yellow square. How many are in the whole cultivation?'), steps: [
        count(L('වත්තේ දිග පැත්තට මෙවැනි කහ කොටු කීයක් තැබිය හැකි ද?', 'How many yellow squares like this fit along the estate?'), L('දිගට', 'Along'), 5, L('කහ කොටුව දකුණට ගෙන යන බව සිතන්න', 'Imagine pushing the yellow square to the right'), L('නිවැරදියි! දිග පැත්තට කොටු 5කි', 'Correct! 5 squares along')),
        count(L('එවැනි පේළි 3ක් ඇත. මුළු වත්තේ තැබිය හැකි කොටු ගණන කීය ද?', 'How many squares for the whole estate? There are 3 rows'), '5 × 3 =', 15, L('5 බැගින් පේළි තුනකි', 'Three rows of 5'), L('නිවැරදියි! කොටු 15කි', 'Correct! 15 squares')),
        count(L('ඒ අනුව, මුළු වත්තේ ඇති පොල් ගස් ගණන ආසන්න වශයෙන් කීය ද?', 'So, about how many coconut trees are there?'), '20 × 15 =', 300, L('20 × 10 = 200 සහ 20 × 5 = 100', '20 × 10 = 200 and 20 × 5 = 100'), L('ඉතා හොඳයි! ගස් 300ක් පමණ වේ. ඒවා එකින් එක ගණන් කළේ නැත', 'Excellent! About 300 trees, without counting them one by one')),
      ],
    },
  },
  {
    id: '6', sight: 'boxes', page: pageBefore('149'), label: L('කුඩා පෙට්ටි', 'Small boxes'), question: {
      text: L('විශාල පෙට්ටියේ ඇසිරිය හැකි කුඩා පෙට්ටි ගණන නිමානය කරන්න', 'How many small boxes can be packed in the large cardboard box?'), steps: [
        count(L('විශාල පෙට්ටියේ පතුලේ දිගට 2ක් ද, පළලට 2ක් ද තැබිය හැකි ය. පතුලේ තැබිය හැකි කුඩා පෙට්ටි ගණන කීය ද?', 'How many small boxes fit on the bottom of the large box? 2 along and 2 across'), '2 × 2 =', 4, L('පෙට්ටි 2 බැගින් පේළි දෙකකි', 'Two rows of 2 boxes'), L('නිවැරදියි! එක් තට්ටුවක පෙට්ටි 4කි', 'Correct! 4 in a layer')),
        count(L('උසට තට්ටු 2ක් තැබිය හැකි ය. ඇසිරිය හැකි මුළු පෙට්ටි ගණන කීය ද?', 'It is 2 layers high. How many altogether?'), '4 × 2 =', 8, L('තට්ටු දෙකේ ම පෙට්ටි 4 බැගිනි', '4 for each of the two layers'), L('ඉතා හොඳයි! කුඩා පෙට්ටි 8කි', 'Excellent! 8 small boxes')),
      ],
    },
  },
  {
    id: '7', sight: 'cars', page: pageBefore('149'), label: L('රථ ගාල', 'Car park'), question: {
      text: L('මහල් 6කින් යුත් රථ ගාලේ නැවැත්විය හැකි උපරිම වාහන ගණන නිමානය කරන්න', 'What is the maximum number of vehicles that can be parked in this six-storied car park?'), steps: [
        count(L('ඉහළ ම මහලේ වාහන 7 බැගින් පේළි 6ක් නැවැත්විය හැකි ය. එම මහලේ නැවැත්විය හැකි වාහන ගණන කීය ද?', 'How many vehicles fit on the top floor? There are 6 rows of 7'), '7 × 6 =', 42, L('7 බැගින් පේළි හයකි', 'Six rows of 7'), L('නිවැරදියි! එක් මහලක වාහන 42කි', 'Correct! 42 vehicles on a floor')),
        count(L('මහල් 6හි ම නැවැත්විය හැකි වාහන ගණන කීය ද?', 'How many vehicles on all 6 floors?'), '42 × 6 =', 252, L('40 × 6 = 240 සහ 2 × 6 = 12', '40 × 6 = 240 and 2 × 6 = 12'), L('නිවැරදියි! වාහන 252ක් පමණ වේ', 'Correct! About 252 vehicles')),
        count(L('252, ආසන්න 10ට වටයන්න', 'Round off that number to the nearest 10'), '252 →', 250, L('එකස්ථානයේ ඉලක්කම 2 වේ. එය 5ට වඩා අඩු ය', 'The digit at the ones place is 2, less than 5'), L('නිවැරදියි! 250', 'Correct! 250')),
        count(L('දැන් 252, ආසන්න 100ට වටයන්න', 'Now round off 252 to the nearest 100'), '252 →', 300, L('දහයස්ථානයේ ඉලක්කම 5 වේ. එබැවින් ඉහළට වටයන්න', 'The digit at the tens place is 5, so it goes up'), L('ඉතා හොඳයි! 300', 'Excellent! 300')),
      ],
    },
  },
]
