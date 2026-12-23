import { useEffect, useRef, useState } from 'react'
import type { Character } from '../character'
import { L } from '../lang'
import { play } from '../lib/sound'
import { drawCertificate, saveCertificate } from './drawCertificate'

/** The certificate of the champion. It can be kept as a picture and shown at home. */
export default function Certificate({ name, won, character, onClose, onAgain }: { name: string; /** The figure of the child. The teacher has none, as it never leaves the child's device. */ character: Character | null; /** When the grand challenge was won. */ won: string; onClose(): void; onAgain?: () => void }) {
  const [picture, setPicture] = useState('')
  const [note, setNote] = useState('')
  const figure = useRef(character)
  const canvas = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    let gone = false
    void drawCertificate(name, won, figure.current).then((drawn) => {
      if (gone) return
      canvas.current = drawn
      setPicture(drawn.toDataURL('image/jpeg', 0.9))
    })
    return () => { gone = true }
  }, [name, won])
  const save = async () => {
    play('tap')
    try {
      if (await saveCertificate(canvas.current!)) setNote(L('Save වුණා!', 'Saved!'))
    } catch (error) {
      // Closing the share sheet is no mistake.
      if ((error as Error).name !== 'AbortError') setNote(L('Save වුණේ නැහැ. පින්තූරේ උඩ ටිකක් තද කරගෙන ඉඳලා save කරන්න.', 'That did not work. Press and hold the picture to save it.'))
    }
  }
  return (
    <div className="veil">
      <section className="certificate" role="dialog" aria-modal="true" aria-label={L('සහතිකය', 'Certificate')}>
        <div>{picture && <img src={picture} alt={L(`${name}, ගණිත ලෝකයේ ශූරයා`, `${name}, Champion of the World of Maths`)} />}</div>
        {note && <p role="status">{note}</p>}
        <button className="main" disabled={!picture} onClick={() => void save()}>{L('Save කරගන්න', 'Save it')}</button>
        <footer><button className="quiet" onClick={() => { play('tap'); onClose() }}>OK</button>{onAgain && <button className="quiet" onClick={() => { play('tap'); onAgain() }}>{L('උත්සවය ආයේ බලන්න', 'See the celebration again')}</button>}</footer>
      </section>
    </div>
  )
}
