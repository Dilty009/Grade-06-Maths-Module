import { lazy, useState } from 'react'
import { cheer, oops } from '../../fx/bus'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import { useApp } from '../../store'
import { spaced } from '../place-value/zones'
import Practical from '../Practical'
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
  const [message, setMessage] = useState('මුලින් 1 kg එකක මිල හොයමු')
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
      setMessage(quarters ? '1 kg කියන්නේ 250 g කොටස් 4ක්. 4න් බෙදන්න' : `මුළු මිල kg ගණනින් බෙදන්න: ${spaced(v.paid)} ÷ ${v.kg}`)
      return
    }
    if (!quarters) {
      play('found')
      cheer(1, button)
      setQuarters(true)
      setMessage(`හරි! 1 kg = රු. ${n}. දැන් ඒක 250 g කොටස් 4කට කැඩුවා`)
      return
    }
    play('right')
    cheer(2, button)
    setQuarters(false)
    setAt(at + 1)
    setMessage(`නියමයි! ${v.name} 250 g = රු. ${n}`)
  }
  return (
    <Practical label="එළවළු කඩේ" page={43} onExit={onExit} scene={<MarketScene key={poster.id} goods={goods} at={at} quarters={quarters} closed={done} />}>
      {done ? (
        <Result title="පෝස්ටරය කඩේ එල්ලුවා!" practical={practical} part={poster.id} stars={stars} nextLabel="ඊළඟ පෝස්ටරයට" onNext={onNext} onExit={onExit} />
      ) : v ? (
        <div className="quiz farm">
          <h2><Picture kind={v.kind} /> බිලේ {v.name} {v.kg} kg = රු.{'\u00a0'}{spaced(v.paid).replace(/ /g, '\u00a0')}. {quarters ? '250 g කීයද?' : '1 kg කීයද?'}</h2>
          <p className="message" role="status"><span key={message}>{message}</span></p>
          <Pad key={`${at}${quarters}`} before={quarters ? `${spaced(kiloPrice(v))} ÷ 4 = රු.` : `${spaced(v.paid)} ÷ ${v.kg} = රු.`} onEnter={answer} />
        </div>
      ) : (
        <div className="quiz farm">
          <div className="poster" style={{ background: paper }}>
            <h3>නැවුම් එළවළු!</h3>
            <ul>{(poster.id === '2' ? BILL : goods).map((g) => <li key={g.name}><Picture kind={g.kind} />{g.name}<b>රු. {quarterPrice(g)}</b><small>250 g</small></li>)}</ul>
            <p>{user?.role === 'student' ? `${user.name}ගේ කඩේ` : ''}</p>
          </div>
          <div className="papers">
            {PAPERS.map((colour, i) => <button key={colour} aria-label={`පාට ${i + 1}`} aria-pressed={colour === paper} style={{ background: colour }} onClick={() => { play('tap'); setPaper(colour) }} />)}
          </div>
          <button className="main" onClick={() => { play('tap'); setDone(true); void record({ practical, part: poster.id, stars, feeling: 0 }) }}>පෝස්ටරය එල්ලමු</button>
        </div>
      )}
    </Practical>
  )
}
