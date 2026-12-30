import { L } from '../../lang'
import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { spaced } from '../place-value/zones'
import Practical from '../Practical'
import { Asking, Message, useMessage } from '../round'
import { farmStars } from './harvest'
import { BILL, kiloPrice, quarterPrice, type Poster } from './market'
import Pad from './Pad'
import Picture from './Picture'

const MarketScene = lazy(() => import('./MarketScene'))
const PAPERS = ['#ffe08a', '#bdeccb', '#ffc6d0', '#c4defa']

/** From the bill to a price for 250 g, and then a poster for the shop. */
export default function Market({ poster, practical, onExit, onNext }: { poster: Poster; practical: string; onExit(): void; onNext?: () => void }) {
  const record = useApp((s) => s.record)
  const user = useApp((s) => s.user)
  const { goods } = poster
  const [at, setAt] = useState(0)
  const [quarters, setQuarters] = useState(false)
  const [mistakes, setMistakes] = useState(0)
  const talk = useMessage(L('පළමුව 1 kg මිල සොයමු', 'First let us find the price of 1 kg'))
  const [paper, setPaper] = useState(PAPERS[0])
  const [done, setDone] = useState(false)
  const stars = farmStars(mistakes)
  const v = goods[at]

  const answer = (n: number, button: Element) => {
    const wanted = quarters ? quarterPrice(v) : kiloPrice(v)
    if (n !== wanted) {
      play('wrong')
      oops()
      setMistakes(mistakes + 1)
      talk.say(quarters ? L('1 kg යනු 250 g කොටස් 4කි. 1 kg මිල 4න් බෙදන්න', '1 kg is 4 lots of 250 g. Divide by 4') : L(`ගෙවූ මුදල kg ගණනින් බෙදන්න: ${spaced(v.paid)} ÷ ${v.kg}`, `Divide the total price by the number of kg: ${spaced(v.paid)} ÷ ${v.kg}`))
      return
    }
    if (!quarters) {
      play('found')
      cheer(1, button)
      setQuarters(true)
      talk.say(L(`නිවැරදියි! 1 kg මිල රු. ${n}කි. දැන් එය 250 g කොටස් 4කට වෙන් කර ඇත`, `Correct! 1 kg = Rs. ${n}. Now it is cut into 4 lots of 250 g`), true)
      return
    }
    play('right')
    cheer(2, button)
    setQuarters(false)
    setAt(at + 1)
    talk.say(L(`ඉතා හොඳයි! ${v.name} 250 g මිල රු. ${n}කි`, `Excellent! ${v.name}: 250 g = Rs. ${n}`), true)
  }
  return (
    <Practical label={L("එළවළු කඩය", 'Fresh Market')} page={43} onExit={onExit} scene={<MarketScene key={poster.id} goods={goods} at={at} quarters={quarters} closed={done} />}>
      {done ? (
        <Result title={L("පෝස්ටරය කඩයේ එල්ලා ඇත!", 'You put up the poster!')} practical={practical} part={poster.id} stars={stars} nextLabel={L("මීළඟ පෝස්ටරයට", 'To the next poster')} onNext={onNext} onExit={onExit} />
      ) : v ? (
        <div className="quiz farm">
          <Asking of={`${at}${quarters}`} round={talk}>
          <h2>{L(<><Picture kind={v.kind} /> බිලට අනුව {v.name} {v.kg} kg මිල රු.{'\u00a0'}{spaced(v.paid).replace(/ /g, '\u00a0')}. {quarters ? '250 g මිල කීය ද?' : '1 kg මිල කීය ද?'}</>, <><Picture kind={v.kind} /> On the invoice: {v.name} {v.kg} kg = Rs.{'\u00a0'}{spaced(v.paid).replace(/ /g, '\u00a0')}. {quarters ? 'How much is 250 g?' : 'How much is 1 kg?'}</>)}</h2>
          <Message round={talk} />
          <Pad key={`${at}${quarters}`} before={quarters ? L(`${spaced(kiloPrice(v))} ÷ 4 = රු.`, `${spaced(kiloPrice(v))} ÷ 4 = Rs.`) : L(`${spaced(v.paid)} ÷ ${v.kg} = රු.`, `${spaced(v.paid)} ÷ ${v.kg} = Rs.`)} onEnter={answer} />
          </Asking>
        </div>
      ) : (
        <div className="quiz farm">
          <div className="poster" style={{ background: paper }}>
            <h3>{L('නැවුම් එළවළු!', 'Fresh Market')}</h3>
            <ul>{(poster.id === '2' ? BILL : goods).map((g) => <li key={g.name}><Picture kind={g.kind} />{g.name}<b>{L(<>රු. {quarterPrice(g)}</>, <>Rs. {quarterPrice(g)}</>)}</b><small>250 g</small></li>)}</ul>
            <p>{user?.role === 'student' ? L(`${user.name}ගේ කඩය`, `${user.name}'s shop`) : ''}</p>
          </div>
          <div className="papers">
            {PAPERS.map((colour, i) => <button key={colour} aria-label={L(`පාට ${i + 1}`, `Colour ${i + 1}`)} aria-pressed={colour === paper} style={{ background: colour }} onClick={() => { play('tap'); setPaper(colour) }} />)}
          </div>
          <button className="main" onClick={() => { play('tap'); setDone(true); void record({ practical, part: poster.id, stars, feeling: 0 }) }}>{L('පෝස්ටරය එල්ලන්න', 'Put up the poster')}</button>
        </div>
      )}
    </Practical>
  )
}
