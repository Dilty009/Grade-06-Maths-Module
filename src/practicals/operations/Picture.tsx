import type { ReactNode } from 'react'
import type { VegetableKind } from './market'

const leaves = <path d="M20 13c-3-5-7-7-9-10 5 0 8 2 9 5 1-3 4-5 9-5-2 3-6 5-9 10z" fill="#3d9a4b" />
const PICTURES: Record<VegetableKind, ReactNode> = {
  carrot: <><path d="M12 13q8-4 16 0-2 16-8 24-6-8-8-24z" fill="#f5821f" /><path d="M14 20h6M19 26h6" stroke="#c95f0c" strokeWidth="1.6" />{leaves}</>,
  leek: <><path d="M17 15h6v20q-3 3-6 0z" fill="#f4f7e4" /><path d="M17 20h6v-6L31 3l-9 7-2-8-2 8-9-7 8 11z" fill="#3d9a4b" /><path d="M17 36l-2 3M20 37v3M23 36l2 3" stroke="#b9b48a" /></>,
  bean: <><path d="M7 10q14 4 25 22-18-2-25-22z" fill="#57a63c" /><path d="M5 20q12 0 24 14-17 2-24-14z" fill="#7cc254" /><path d="M7 10L4 6M5 20l-3-3" stroke="#3a7a2a" strokeWidth="2" /></>,
  cauliflower: <><path d="M4 20q2 18 16 18t16-18l-8 8H12z" fill="#69b34c" /><g fill="#fff6dc" stroke="#e2d3a2"><circle cx="13" cy="19" r="7" /><circle cx="27" cy="19" r="7" /><circle cx="20" cy="13" r="8" /><circle cx="20" cy="23" r="7" /></g></>,
  beetroot: <><path d="M8 22q0-9 12-9t12 9q0 8-9 11l-3 6-3-6q-9-3-9-11z" fill="#a01f55" /><path d="M13 20q2-4 6-4" stroke="#d9608f" strokeWidth="2" fill="none" />{leaves}</>,
  redCabbage: <><circle cx="20" cy="22" r="15" fill="#7b2d86" /><path d="M20 37V13M20 27q-8-2-10-10M20 27q8-2 10-10M20 19q-4-2-5-6M20 19q4-2 5-6" stroke="#e3b5e6" strokeWidth="1.7" fill="none" /></>,
}

/** A small drawing of a vegetable, for the bill and the poster. */
export default function Picture({ kind }: { kind: VegetableKind }) {
  return <svg className="veg" viewBox="0 0 40 40" aria-hidden="true">{PICTURES[kind]}</svg>
}
