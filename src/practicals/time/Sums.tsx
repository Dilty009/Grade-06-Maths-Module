import { count, L, one } from '../../lang'
import { lazy, useState } from 'react'
import { play } from '../../lib/sound'
import Result from '../../screens/Result'
import Pad from '../operations/Pad'
import Practical from '../Practical'
import { Asking, Message, Next, useRound, type LevelProps } from '../round'
import { two } from './clock'
import { moves, resultOf, stagesOf, tableAt, type SumLevel } from './sums'

const SumScene = lazy(() => import('./SumScene'))

/** Times are added and taken away column by column. A full 60 or 24 becomes one of the next unit, not a ten. */
export default function Sums({ level, practical, onExit, onNext }: { level: SumLevel } & LevelProps) {
  const { sign, big, small, per, sums } = level
  const plus = sign === '+'
  const round = useRound(practical, level.id, L(`වම් පස ${big} තීරය ද, දකුණු පස ${small} තීරය ද ඇත. ${small} තීරයෙන් ආරම්භ කරමු`, `${big} are on the left, ${small} on the right. First let us work in the ${small} column`.replace(/^./, (c) => c.toUpperCase())))
  const [at, setAt] = useState(0)
  const [step, setStep] = useState(0)
  const sum = sums[at]
  const { a, b, story } = sum
  const stage = stagesOf(level, sum)[step]
  const move = moves(level, sum)
  const answer = resultOf(level, sum)
  const past = (s: 'move' | 'small' | 'big') => stagesOf(level, sum).indexOf(s) >= 0 && step > stagesOf(level, sum).indexOf(s)
  const [glasses, beads] = tableAt(level, sum, stage)
  const last = at + 1 === sums.length
  // What the big column starts with after one was carried or opened.
  const top = a[0] + (past('move') ? (plus ? 1 : -1) : 0)
  const opened = a[1] + (!plus && move ? per : 0)
  const pads = {
    join: { before: `${a[1]} + ${b[1]} =`, answer: a[1] + b[1], hint: L(`${small} තීරයේ සංඛ්‍යා දෙක එකතු කරන්න`, `Add the ${small}`), praise: L(`${small} ${a[1] + b[1]}කි! එහි සම්පූර්ණ ${big} 1ක් ඇත`, `${a[1] + b[1]} ${small}! That has 1 full ${one(big)} in it`) },
    small: {
      before: plus ? (move ? `${a[1] + b[1]} − ${per} =` : `${a[1]} + ${b[1]} =`) : `${opened} − ${b[1]} =`, answer: answer[1],
      hint: plus ? (move ? L(`${big} 1ක් සෑදීමට ගත් ${small} ${per} අඩු කරන්න`, `Take away the ${per} ${small} that went into 1 ${one(big)}`) : L(`${small} තීරයේ සංඛ්‍යා දෙක එකතු කරන්න`, `Add the ${small}`)) : L('ඉහළ සංඛ්‍යාවෙන් පහළ සංඛ්‍යාව අඩු කරන්න', 'Subtract the lower one from the upper one'), praise: L(`නිවැරදියි! ${small} තීරයේ ${two(answer[1])} ලියමු`, `Correct! Let us write ${two(answer[1])} in the ${small} column`),
    },
    big: {
      before: plus ? `${past('move') ? '1 + ' : ''}${a[0]} + ${b[0]} =` : `${top} − ${b[0]} =`, answer: answer[0],
      hint: plus ? (move ? L(`ගෙන ගිය ${big} 1 ද එකතු කරන්න`, `Add the 1 ${one(big)} that was carried too`) : L(`${big} තීරයේ සංඛ්‍යා දෙක එකතු කරන්න`, `Add the ${big}`)) : (move ? L(`${big} 1ක් ගත් බැවින් දැන් ඉතිරි ව ඇත්තේ ${top}කි`, `1 ${one(big)} was carried away, so now there are ${top}`) : L(`${big} තීරයේ සංඛ්‍යා අඩු කරන්න`, `Subtract the ${big}`)), praise: L(`ඉතා හොඳයි! පිළිතුර ${big} ${answer[0]}යි ${small} ${answer[1]}යි`, `Excellent! The answer is ${count(answer[0], big)} and ${count(answer[1], small)}`),
    },
  }
  const pad = stage === 'join' || stage === 'small' || stage === 'big' ? pads[stage] : undefined
  const carry = () => {
    play('whoosh')
    setStep(step + 1)
    round.say(plus ? L(`නිවැරදියි! ${small} ${per}ක්, ${big} 1ක් විය`, `Correct! ${per} ${small} became 1 ${one(big)}`) : L(`නිවැරදියි! ${big} 1ක් ගෙන ${small} ${per}ක් කළෙමු`, `Correct! 1 ${one(big)} was opened into ${per} ${small}`), true)
  }
  return (
    <Practical
      label={plus ? L('කාලය එකතු කිරීම', 'Addition of time') : L('කාලය අඩු කිරීම', 'Subtraction of time')} page={level.page} onExit={onExit}
      scene={<SumScene key={`${sign}${level.id}${at}`} big={glasses} small={beads} first={plus ? a[1] : a[1]} per={per} closed={round.done} />}
    >
      {round.done ? (
        <Result title={plus ? L('කාලය එකතු කර ඇත!', 'You added the times!') : L('කාලය අඩු කර ඇත!', 'You subtracted the times!')} practical={practical} part={level.id} stars={round.stars} nextLabel="Next" onNext={onNext} onExit={onExit} />
      ) : (
        <div className="quiz farm" key={at}>
          <p className="step">{at + 1}/{sums.length}</p>
          {story && <h2 className="tale">{story}</h2>}
          <div className="timesum" role="img" aria-label={`${big} ${a[0]} ${small} ${a[1]} ${sign} ${big} ${b[0]} ${small} ${b[1]}`}>
            <span /><small>{big}</small><small>{small}</small>
            <span /><b>{past('move') && !plus ? <><s>{a[0]}</s> {top}</> : <>{past('move') && <sup>1</sup>}{a[0]}</>}</b><b>{past('move') && !plus ? <><s>{two(a[1])}</s> {opened}</> : two(a[1])}</b>
            <span>{plus ? '+' : '−'}</span><b>{b[0]}</b><b>{two(b[1])}</b>
            <span /><b className="total">{past('big') ? answer[0] : ' '}</b><b className="total">{past('small') ? two(answer[1]) : ' '}</b>
          </div>
          <Asking of={stage === 'done' ? 'big' : stage} round={round}>
          <Message round={round} />
          {pad && (
            <Pad
              key={stage} before={pad.before} zeros={stage !== 'big'} onEnter={(n, button) => {
                if (n !== pad.answer) return round.slip(pad.hint)
                round.hit(pad.praise, stage === 'big' ? 2 : 1, button)
                setStep(step + 1)
              }}
            />
          )}
          {stage === 'move' && <button className="main" onClick={carry}>{plus ? L(`${small} ${per}කින් ${big} 1ක් සාදමු`, `Make 1 ${one(big)} from ${per} ${small}`) : L(`${small} ${a[1]}න් ${b[1]}ක් අඩු කළ නොහැකි ය. ${big} 1ක් ගනිමු`, `${b[1]} ${small} cannot be subtracted from ${a[1]} ${small}. Let us carry 1 ${one(big)}`)}</button>}
          {stage === 'done' && <Next last={last} onClick={() => { if (last) return round.finish(); setAt(at + 1); setStep(0); round.say(L(`${small} තීරයෙන් ආරම්භ කරමු`, `Start with the ${small} column`)) }} />}
          </Asking>
        </div>
      )}
    </Practical>
  )
}
