import { isValidElement, useEffect, useLayoutEffect, type ReactNode } from 'react'
import { deal } from '../fx/bus'
import { play } from '../lib/sound'
import { useApp } from '../store'
import Hole from '../three/Hole'
import { useWorld } from '../three/world'

interface Props {
  label: string
  /** The 3D part. Give it a `key` for each level, so that every level is dealt afresh. */
  scene: ReactNode
  onExit(): void
  children: ReactNode
}

/** The layout of every table-top practical: the open 3D table and a panel for words and answers. */
export default function Practical({ label, scene, onExit, children }: Props) {
  const finale = useWorld((s) => s.finale !== null)
  const name = useApp((s) => (s.user?.role === 'student' ? s.user.name : ''))
  useLayoutEffect(() => {
    useWorld.setState({ content: scene })
  })
  // The scene's key changes with the level.
  const level = isValidElement(scene) ? scene.key : null
  useEffect(() => {
    deal()
    play('deal')
  }, [level])
  useEffect(() => () => useWorld.setState({ content: null, finale: null }), [])
  return (
    <div className={finale ? 'practical finale' : 'practical'}>
      <Hole shot="play">
        <button className="back over" onClick={onExit}>ආපහු</button>
        {finale && <p className="wishes"><strong>සුබ පැතුම්!</strong><b>{name}</b></p>}
      </Hole>
      <section className="panel" aria-label={label}>{children}</section>
    </div>
  )
}
