# The Maths Class · 6 ශ්‍රේණිය ගණිතය

The app of The Maths Class (#themathsclz). Grade 6 maths practicals (Sri Lanka, Sinhala and English medium) as 3D activities in the browser. Works on phones and computers, and offline after the first load.

## Run

```
npm install
npm run dev
npm test            # maths and progress rules
npm run test:db     # database access rules, needs a local Postgres, not as root
npm run build       # site with offline support, in dist/
npm run build:single  # one HTML file for a preview, in dist-single/
```

`npm run dev` and `build:single` run in trial mode: a sample class, saved only on that device. `npm run build` uses the real database in `.env.production`. Do not enter real children's names in trial mode.

## Real logins (Supabase)

1. Create a project at supabase.com.
2. Install the Supabase CLI, then run `supabase link`, `supabase db push` and `supabase functions deploy manage-students`.
3. In `.env.production`, fill in the project URL and the **publishable** key. Never put the secret key in this app.
4. Build and host `dist/` on any static host. Vercel builds `main` from this repository with its default Vite settings.
5. In Supabase, under Authentication > URL Configuration, set the Site URL to the address of the app, so the confirmation email leads back to it.

Teachers sign up with an email address. Children have no email: they log in with a class code, a register number and a 6-digit PIN from the teacher. For a child we store a first name, a number, stars and a self-rating, and nothing else. Removing a child deletes their results too.

On the free plan, Supabase pauses a project after a week without use, for example in school holidays. It has to be started again from the dashboard.

## Branches

Work goes to `dev` first. `main` is the live site and only gets work that has been looked at and approved. Test versions on Vercel, and the single-file build, keep all data on the device and never reach Supabase.

Before merging the countries to `main`, apply `supabase/migrations/20261224000000_openings.sql` to the live database. It only adds a table.

## The brand

- `src/brand/paths.ts` holds the logo as lines, traced from its owner's picture files (1000 and 3000 pixels wide). Do not change its shapes; use it in black or white. `Logo.tsx` draws it on a page, `src/three/Crest.tsx` as a solid, for the balloon over the map, the boat and the spaceship.
- The app icon (`public/icon-*.png`, `apple-touch-icon.png`) is a picture made from the 3D pieces of the app: the two children in the spaceship with the logo, over the small planet of grade 5. `icon-maskable-512.png` has more room around it, because Android cuts the icon to a circle. `icon.svg`, for the browser tab, is the mark alone.
- The welcome is written in `index.html`, so that it also covers the time in which the app loads. `src/brand/welcome.ts` ends it: the child presses the button, a voice (`welcome-si.mp3`, `welcome-en.mp3`) speaks the line, and the view goes on. Another touch skips the voice. It shows the spaceship on the small planet of grade 5: three pictures (`src/brand/welcome-*.webp`, drawn from the app's own 3D shapes) that the build writes into the page. Before a login they glide to the very place where the ship then stands in 3D (`glideToLogin`, `port`); for a child who is logged in the ship flies off behind the clouds. This happens once each time the app is opened. The Sinhala recording was made by the owner of the class with an AI voice, and has music added; its last 1.3 seconds ring on while the clouds close. The English one is Microsoft's `en-US-AndrewNeural`.
- The pictures in `public/` for the home screen show the same mark. Phones keep the old picture until the app is added to the home screen again.
- The brand stays out of the practicals.

## Planets

Each term of the school year is a planet, and the first screen after the login (`screens/Planets.tsx`) shows all three among the stars: water with the islands of the map, a jungle, and fire. `src/worlds.ts` says which ones a child can land on. A press on an open planet lets the camera fall towards it (`landing`), the clouds close, and it sinks down to the map from high above. A button on the map of the world leads back to space. In the state of the 3D world (`three/world.ts`) `planet` is null in space.

After the first crowning the celebration leads to space. A spaceship fetches the child from the first planet and flies to the second (`flight`: `board`, `fly`, `arrive`; the places, camera shots and times are in `three/planets.ts`, the rest in `three/Space.tsx`). This is seen once (`flown` in the journey on the device), also by children who were crowned before it existed. From then on the ship waits there with the child on board. In trial mode the "Test:" bar in space shows it.

### The teacher

`three/people/teacher.ts` makes the teacher of the class, after photos that are not in this repository. He wears a red suit wherever he gives a medal (`teacher`), and a suit sewn with golden and red beads when he crowns the child (`teacher-gala`). The beads are in `beads.ts`: one draw for each arm, leg and the body, and their sparkle is worked out on the graphics chip.

The login is in space too (`three/Arrival.tsx`): the spaceship brings a girl and a boy from class 5 to class 6. At first only the small planet of class 5 is there. It is lost in the distance while the ship flies far out, the three planets come up one after the other (`risen`, then `BEHIND`), and the ship returns through a golden ring with the name of class 6. It sets off when the login appears (`arriving`). The way and the times are `ARRIVAL_WAY` and `ARRIVAL` in `three/planets.ts`. On the first login the child chooses the girl or the boy in the ship. After the login the camera draws back without clouds, the planets glide to their own places, and the ship flies on to the first planet.

### Adding the next term

The second and third planet have nothing on them until their books are out (`last: null` in `WORLDS`). What is ready: the planet, its lock, and the journey, which ends with "New countries are waiting" instead of "coming soon" once `last` names the grand challenge of that term. What has to be done with the book:

- Give its lessons, levels and finals ids of their own. Results are saved by id, so everything of the first term stays as it is.
- `LESSONS`, `COUNTRIES`, `ISLANDS`, `GRAND`, `standings` and `places.ts` mean the first term. Give each planet its own lists. Do not add lessons to the first ones: modules with the same name would become one country, the map has room for three, and children who have won would no longer have finished.
- `openings.country` in the database allows 2 to 9, and 9 is the turtle. A teacher who wants to open a country of a later term needs a migration.
- The clothes that stars open were set against the total of the first term.

## Countries

Each module of the textbook is a country (`src/countries.ts`), its lessons are islands. A country opens when the final challenge of the one before is won, or when the teacher opens it for a child or the class. The final challenge opens when every level of the country is done, with any number of stars. Inside a country the islands open one after the other, each when every level of the one before is finished; a country opened by the teacher has all its lesson islands open. Each finished island gives a treasure chest with one thing for the child's character (`lesson` in `src/wardrobe.ts`); the right to it comes from the saved results, not from the device. The final's questions are in `src/practicals/final/pool.ts`: 8 are asked, and 6 right at the first try open the gate. A country where a child has already played never closes.

### From island to island

When an island opens, a wooden bridge builds itself plank by plank from the last one and the child walks over it (`three/Crossing.tsx`). Islands that are still locked are joined only by loose planks on the water. When a country's final challenge is won, the doors of its gate swing open on a great light, the child walks into it, comes out on the other side, jumps into the boat of The Maths Class and sails to the first island of the next country (`three/Voyage.tsx`). The steps of `voyage` in `three/world.ts` are `gate`, `light` (`GateLight.tsx`), `shore` (the camera changes sides while the screen is white, `.dazzle`), `lock`, `break` and `sail`. A gate is turned so that the way through its door goes straight on from the bridge (`through` in `places.ts`, `atGate` in `footpath.ts`), and the boat waits on the same line. So the child never has to turn back. If the teacher opened the country, only the sailing is shown. The bridges, the child's paths, the way of the boat and the times are in `three/footpath.ts`; `footpath.test.ts` checks that nobody walks on water and that the boat touches no island, so run it after moving an island. The order of the steps is in `walk` and `sail` in `screens/StudentHome.tsx`.

### What comes next

A child never has to guess the next step. `nextStop` in `src/way.ts` works it out: the open island with levels left, then the final challenge, then another country, then the grand challenge.

- The level that finishes an island, whichever it is, ends with "Island finished!" and one button to the treasure (`Result.tsx`, `treasureWaits`).
- The list of a finished island keeps a button at its lower edge: to the treasure while the chest is closed, and later to the next stop (`Lesson.tsx`).
- The map of a country has no such button, at the wish of the owner of the class: the names of the islands and the red one of the final challenge are the way on. After the visit of the turtle the child is back in the same country.
- The fitting room has a button at its lower edge that leads straight to the activities the child played last, or to the next stop when they are finished (`whereLeft`, `follow`). Before the first activity it leads to the planets. "Back" leads to where the child came from.
- On the turtle a lit cell leads to the next open puzzle. When the shell is gold, a button opens a list of all nine puzzles and the secret number, to play them again.

In trial mode, "Leave one level" in the "Test:" bar finishes an island but for one short level.

On the map of the world the names lie on open water and point to their country with an arrow, so that no island is covered. Their places are the `signs` in `three/places.ts`, one set for tall and one for wide windows.

## The turtle

The further learning module of the textbook ("Let us play with numbers") is not a country. A turtle swims between them with nine puzzles on its shell (`src/turtle/shell.ts`). It comes after the first island, or when the teacher opens it (saved as country 9), and nothing waits for it. It swims round every country in turn on the path in `src/three/turtlePath.ts` and dives where the way is narrow; its button stays in one place, and a press calls the turtle there before the shell opens. Each puzzle from 4 on is described in its data file (`tarsia.ts`, `zero.ts`, `maze.ts`, `multiply.ts` for 7 and 8, `divide.ts` for 9 and the last secret). When all nine cells are lit, the secret number of page 38 opens (`SecretPuzzle.tsx`, saved as `turtle-secret`), and its answer turns the shell to gold. The turtle then gives the child a golden shell too (`turtle/Reward.tsx`, `three/Award.tsx`, times in `three/award.ts`) and a stamp in the passport. This is seen once (`golden` in the journey), also by children who found the secret before it existed; it is kept smaller than the end of the world on purpose.

Its results are saved like any other, under `turtle-1` and so on, always with one star. They are left out of every star total (`starsOf`), of the averages and of the hard levels. Its own gifts are wardrobe items with `lesson: 'shell-3'`, the number being the lit cells they take. End a puzzle with `turtle/Won.tsx`, not `Result.tsx`, and use `usePuzzle`, which does not count mistakes. Half-finished squares wait on the device.

## The end of the world

The whole term ends in three steps, kept apart in `src/grand.ts` and in the journey on the device (`lights`, `palace`, `crowned`), so that each is seen once:

1. The last island of the last country to be finished: night falls, every island lights up in turn and golden bridges join the countries (`three/lamps.tsx`, `three/Palace.tsx`). The country's own final challenge opens as usual.
2. All three countries won: a palace rises where the bridges meet and opens the grand challenge. Its name on the map leads to the palace, where the child walks up the carpet and starts the challenge with a second button. The music is `emerge` and `ascend` in `lib/sound.ts`. The challenge is saved as `final-world`. It has 12 questions, 4 from each country with every lesson in it, and 9 right at the first try win it (`GRAND_ASKED` and `GRAND_NEEDED` in `practicals/final/pool.ts`). Each sets a jewel in a crown. Children who had finished before this existed get steps 1 and 2 at their next visit.
3. Grand challenge won: the celebration (`screens/Celebration.tsx`, `three/Gala.tsx`). The child rides the turtle past every country, their name is written in stars, and the teacher crowns them. The turtle comes to rest beside the square of the palace, and the child leaps from its shell to the podium. The times are in `ACTS` in `three/parade.ts`. The music while the stars gather is `starlight` in `lib/sound.ts`. A child who has solved all of the turtle's puzzles and its last secret rides on the golden shell, which shines and leaves sparks; anyone else rides on the green one. From then on the child stands on the red carpet of the palace whenever the map of the world is shown (`onCarpet` in `three/world.ts`); inside a country they are on an island as before. The crown is a wardrobe item with `lesson: 'final-world'`.

The certificate (`screens/drawCertificate.ts`) is drawn on the device with the child's name, and nothing is sent anywhere. It can be opened again from the passport, and the celebration from there. In trial mode the "Test:" bar jumps to each step.

## Mediums

A child or a teacher chooses Sinhala or English medium when logging in, and can change it later with the button on the map or the teacher's page. The choice stays on the device (`g6.medium`); lessons, levels and results are the same in both, so no stars are lost.

Both versions are written where they are used: `L('සිංහල', 'English')` from `src/lang.ts`. It works for texts, page numbers and examples alike. The medium is fixed while the app is open, and changing it loads the app again. Every new text needs both; `src/english.test.ts` fails if Sinhala is left in the English lessons.

The Sinhala side keeps the English words people use for apps: Login, Logout, Password, Account, Class code, Back, Next, Map, Level, Add, Delete, Lock. Sentences around them, and everything about maths, stay in Sinhala as in the textbook.

What a child reads in Sinhala is written Sinhala (ලිඛිත භාෂාව), with subject and verb agreeing, worded as an exam paper asks it: what is given first, then exactly what to find (`… ගණන කීය ද?`, `… කුමක් ද?`, `… සියල්ල තෝරන්න`). The child is ඔබ. The teacher's page and the test buttons of the trial copy still use everyday Sinhala.

The English side follows the English medium textbook, not a translation: its terms ("ones place", "digital index", "round off"), names and page numbers. Where the books differ:

- Module 3 up to p. 186: the English book is one page earlier (`pageBefore`).
- p. 7: Ajith also has a Rs. 50 note. The digits the English book asks for Nipun and Ajith are not in their amounts, so the app asks the digits of the Sinhala book.
- p. 103 repeats 300 seconds where the Sinhala book has 3600. p. 118 has March 8 for March 18.
- p. 166 says the bulbs light "2 times per second"; its table shows every 2 seconds, which the app uses.
- p. 176 leaves out 405. p. 184 asks for the multiples of 32, the Sinhala book for its factors.

## Layout

- `src/practicals/catalog.ts`: lessons in textbook order
- `src/practicals/place-value/`: rules (`logic.ts`, `money.ts`, `missions.ts`, `zones.ts`, `grid.ts`, tested), 3D (`Scene.tsx`, `MoneyScene.tsx`, `DigitsScene.tsx`, `TrainScene.tsx`, `GridScene.tsx`) and screens
- `src/practicals/operations/`: adding and subtracting (`harvest.ts`, tested; `HarvestScene.tsx`; `Harvest.tsx`)
  - multiplying (`field.ts`, `Multiply.tsx`), ×10 and ÷10 (`shift.ts`, `ShiftMachine.tsx`), sharing with long division (`share.ts`, `Divide.tsx`) and the shop poster (`market.ts`, `Market.tsx`); the rules are tested in `rest.test.ts`
  - `Pad.tsx` takes answers of several digits. With `zeros` it takes two digits and keeps a 0 in front, for times and dates. In a `Step`, `zeros: 'must'` asks for that 0 as the book does (p. 117-118); leaving it out gives a hint and costs no star
- `src/three/Swarm.tsx` flies many small things about in one draw; `DigitTile.tsx` and `Plate.tsx` show digits on the table
- `src/practicals/number-line/`: the frog pond and the numbers between two flags (`line.ts`, `PondScene.tsx`), the thermometer and the sea (`heat.ts`, `GaugeScene.tsx`) and the crocodile that compares (`croc.ts`, `CrocScene.tsx`); tested in `line.test.ts`
- `src/practicals/angles/`: lesson 4, angles. `figures.ts` holds the drawings measured from the textbook, `Board.tsx` draws sticks, coloured angles and letters. The name a child gives the dancer (`Dancer.tsx`) stays in that level and is not saved.
- `src/practicals/time/`: lesson 5, time. `clock.ts` and `convert.ts` hold the questions; `sums.ts` holds the sums in columns of 60 and 24. In `Day.tsx` a finger brings the sun to a full ten minutes and `HoldButton.tsx` goes on minute by minute, faster while it is held; a time that the question names must be exact, and nearly there costs no star.
- `src/practicals/rounding/`: lesson 6, estimation and rounding. A ball rolls off a hill to the nearest ten or hundred.
- `src/practicals/factors/`: lesson 7, factors and multiples. `levels.ts` holds every question with what the table shows for it; `Trays.tsx` is the one level that is played differently.
- `src/practicals/number-types/`: lesson 8, odd and even, primes, square and triangular numbers, patterns. `levels.ts` holds every question.
- `src/practicals/Quiz.tsx`: runs step-by-step questions (typed, chosen, or several chosen). `QuizLesson.tsx` makes a lesson page of such levels. Shared tables for them: `GroupScene` (things in rows or on plates), `BulbScene`, `CardScene` (a number, its digits and two gates).
- `src/practicals/Lesson.tsx`: the list of activities of a lesson
- `src/three/`: the one 3D world behind every child screen (`Universe.tsx`): the map (`Islands.tsx`), the table island (`Table.tsx`), the
  sky and sea, and the camera (`Rig.tsx`). A screen leaves a `Hole` where the world should show and names the shot it wants.
  Fewer pixels are drawn on slow devices; add `?quality=high` to the address to keep full sharpness.
- `src/fx/`: celebrations. Call `cheer(1 | 2 | 3)` or `oops()` and the confetti, fireworks, the child's character and the blocks all react.
- `chestMusic` in `src/lib/sound.ts`: the music of the treasure chest, written for the app and played by the browser, with no recording. The chest (`three/Chest.tsx`) calls each part when it falls, lands and shakes; opening it plays the tune. Use `inTune` for music that must be able to stop early: `fadeMusic` ends it, and so does the sound button.
- `src/lib/haptics.ts`: vibration on Android phones, in one place so that a store app can use the phone's own haptics. `play()` in
  `src/lib/sound.ts` adds it to the sounds that have a feeling of the same name; `feel()` is for the rest (medal, trophy, chest, locks).
  The sound button on the map turns both off. iPhones do not let a web page vibrate.
- `src/turtle/`: the shell (`TurtleHome.tsx`), magic squares (`magic.ts`, `MagicPuzzle.tsx`, `FindPuzzle.tsx`, `MagicScene.tsx`) and the palindrome machine (`palindrome.ts`, `PalindromePuzzle.tsx`, `PalindromeScene.tsx`); tested in `turtle.test.ts`. The turtle itself is in `src/three/turtle.ts` and `Turtle.tsx`.
- `src/practicals/Practical.tsx`: the layout to use for each new practical. End it with `screens/Result.tsx` to get the night-time finale
- `src/practicals/guide.tsx`: tells a child what to do now. `Todo` is the one line about the step, always in the same place; `KeysOr` shows the number keys only while a number is wanted, and otherwise one big button that does the same as the press on the table; a practical gives `Practical` a `guide` naming the step, and its scene has a `TapHere` (`three/TapHere.tsx`), a hand that taps, pulls a thing to its place (`to`), or slides to and fro where the place is the answer (`sway`). `useHand` decides when it is seen: at once the first two times a child meets a kind of step, later after six seconds without a move or after a wrong press. With `once` it does not come back, where it would give an answer away. A practical that is worked on the table by dragging or by tapping in order uses all this. Nothing that is only a sign may look like a button.
- `src/lib/numberKeys.ts`: typing on a computer's keyboard. `Pad` and `Next` have it already; any other number keys on the screen need it too
- `src/practicals/round.tsx`: the message, the mistakes and the buttons of a level. Put a question that is followed by another one without a Next button inside `Asking`, so that the praise stays with the answered question and never stands under the next one
  with the medal and the trophy.
- `src/three/people/`: the girl, the boy and the teacher, who is drawn after the owner of The Maths Class (`bodies.ts`), how they move (`Figure.tsx`) and the prize-giving (`Ceremony.tsx`).
  A child's character and clothes (`src/character.ts`) are saved on the device first and then in the child's account (table `characters`), so they are there on every device. Only the child can read them; the teacher cannot. The newest change wins, on the whole figure. A figure from the account wears only what the child has won.
- `src/wardrobe.ts`: what a character can wear and how many stars open each thing (stars are counted, never spent). The 3D clothes are in `src/three/people/clothes.ts`; to add one, add it to both. `only` marks what is shown to a girl or to a boy alone; keep the prizes of both equal in number and stars (a test checks it). The child is dressed in the fitting room of the spaceship (`src/three/FittingRoom.tsx`), with a real mirror and a rail with clothes that fit the child. The pages of the wardrobe are `PAGES`, two kinds of things on each; the small pictures are drawn from the 3D things themselves (`src/three/people/pictures.ts`), so a new thing gets its picture by itself.
- `src/teacher/`: the teacher's page. `summary.ts` holds the rules (who needs help, class averages, where a child is on the way); the rest only draws. `Journey.tsx` has what belongs to the terms: the way of the class through the countries, the grand challenge, and the certificate of a champion, which shows a crown because only the child can see their figure.
- `src/backend/`: one interface with two versions, trial (`local.ts`) and real (`supabase.ts`)
- `src/store.ts`: saves results on the device first, then sends them when there is a connection
- `supabase/`: tables, access rules, and the function that creates children's logins

Answers are always calculated in code, not copied from the textbook, because the printed keys contain mistakes. Do not copy textbook pictures or text: they belong to the National Institute of Education.

## Examples come from the textbook

Every practical uses the numbers, names and stories of the pupils' textbook (first term), so that a child can follow both together. Each level carries its `page`, which `Practical` shows above the table. What is not in the textbook is marked as practice, such as the two smaller digit grids.
