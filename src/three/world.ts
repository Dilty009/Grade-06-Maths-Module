import type { ReactNode } from 'react'
import * as THREE from 'three'
import { create } from 'zustand'
import type { Character } from '../character'
import { LESSONS } from '../practicals/catalog'

/** Where the camera looks: the planets of the school year, all countries, one country, one island, the shell of the turtle, the turtle beside the child who gets its gift, the palace in the middle, the great parade, or the table. */
export type Shot = 'space' | 'login' | 'choose' | 'dress' | 'world' | 'map' | 'shell' | 'award' | 'palace' | 'gala' | 'lesson' | 'play'

/** Not there, coming now, or there. */
export type Growth = 'no' | 'coming' | 'yes'

interface WorldState {
  shot: Shot | null
  /** What is on the table: the 3D part of the open practical. */
  content: ReactNode
  /** The hand shows on the table how a step is done. */
  hand: boolean
  /** Stars won, while the night-time finale is showing. */
  finale: number | null
  /** Darkness from 0 to 1 that a practical asks for, such as the one about day and night. */
  dusk: number | null
  /** The character that is being tried on, on the screen where the child chooses one. */
  chosen: Character['body'] | null
  /** The login is on the screen, and the spaceship with both children sets off. Before that it waits. */
  arriving: boolean
  /** Clothes that are being tried on. */
  trying: Character | null
  /** The camera is falling towards an island, behind the closing clouds. */
  diving: boolean
  /** The island where the child stands: the last one visited. */
  island: string
  /** The grand challenge is won: on the map of the world the child stands on the red carpet of the palace, not on an island. */
  champion: boolean
  /** The child has come to the palace to begin the grand challenge. */
  visiting: boolean
  /** The planet, or term, whose map is on the screen, counted from 0. Null shows all planets in space. */
  planet: number | null
  /** Planets a child can land on. */
  planets: boolean[]
  /** The planet towards which the camera falls. */
  landing: number | null
  /** A locked planet that was pressed shakes for a moment. */
  knocked: number | null
  /** The spaceship brings a champion to the next planet: the child gets on, it flies, it is there. */
  flight: { to: number; step: 'board' | 'fly' | 'arrive' } | null
  /** The planet beside which the spaceship with the child waits. Null before the first journey. */
  docked: number | null
  /** The country on the screen, counted from 0. Null shows all of them. */
  country: number | null
  /** Which countries are open, as the map shows it now. */
  open: boolean[]
  /** Islands that are open, as the map shows it now. */
  isles: string[]
  /** The treasure chest on a finished island: it has landed, or its lid is open. */
  chest: { isle: string; open: boolean } | null
  /** A new island is being opened: its lock shakes, it breaks, a bridge is built, then the child walks over it. */
  hop: { from: string; to: string; step: 'lock' | 'break' | 'build' | 'walk' } | null
  /**
   * A new country is being opened: its lock shakes, it breaks, then the child sails there. Before that, a child who has won the
   * final challenge goes `through` the gate: its doors open, the child walks into the light, and comes out at the boat.
   */
  voyage: { from: number; to: number; through: boolean; step: 'gate' | 'light' | 'shore' | 'lock' | 'break' | 'sail' } | null
  /** Countries, counted from 0, whose gate stands open. */
  gates: number[]
  /** Islands whose lamps burn, while the world of maths is lit up at night. Null before that. */
  lit: string[] | null
  /** The golden bridges that join the countries, and the palace where they meet. */
  bridge: Growth
  palace: Growth
  /** The shell of the turtle: its lit and open cells by number, the one that is chosen, and whether its gift swims beside it. */
  /** The child has called the turtle: it is on its way to its button, or has arrived there. */
  call: 'coming' | 'here' | null
  shell: { lit: number[]; open: number[]; chosen: number | null; gift: boolean; /** Still green, although the last secret is found: it turns to gold in a moment. */ plain: boolean }
}

/** The map before a child has logged in. */
export const ATLAS = { island: LESSONS[0].id, champion: false, visiting: false, planet: null as number | null, planets: [true, false, false], landing: null, knocked: null, flight: null, docked: null, country: null, open: [true, false, false], isles: [LESSONS[0].id] as string[], chest: null, hop: null, voyage: null, gates: [] as number[], call: null, lit: null as string[] | null, bridge: 'no' as Growth, palace: 'no' as Growth, shell: { lit: [] as number[], open: [] as number[], chosen: null, gift: false, plain: false } }

export const useWorld = create<WorldState>(() => ({ shot: null, content: null, hand: false, finale: null, dusk: null, chosen: null, arriving: false, trying: null, diving: false, ...ATLAS }))

/** On the map of the world, the champion stands before the palace, and so does a child who visits it. Inside a country the child is on an island as usual. */
export const onCarpet = (s: WorldState) => (s.champion || s.visiting) && s.country === null && s.palace === 'yes' && (s.shot === 'world' || s.shot === 'shell' || s.shot === 'palace')

/** The part of the window that is not covered by a panel. Read every frame, so it is not React state. */
export const view = { x: 0, y: 0, width: 1, height: 1 }

/** How far the child's figure is turned while it is dressed, and how many things have been put on. */
export const fitting = { turn: 0, changes: 0 }

/** Shared by the sky, the sea and the lights. `night` goes from 0 to 1, `clear` is how far one can see. */
export const sky = { night: 0, clear: 1, flash: new THREE.Color(0, 0, 0) }

/** Where the turtle is now, for the light water around it. Moved every frame. With radius 0 it is under water. */
export const swimmer = { x: 0, z: 0, radius: 0 }

/** Where the planet of grade 5 and the spaceship on it are in the window, in pixels, while the login waits. `r` is the length of 1 in their own measure; 0 before they are drawn. */
export const port = { planet: { x: 0, y: 0, r: 0 }, ship: { x: 0, y: 0, r: 0 } }

/** The name buttons on the map, moved with their islands every frame. */
export const labels = new Map<string, HTMLElement>()

/** In front of the child's hands. New cards and coins fly from here. */
export const handTip = new THREE.Vector3(0, 2, -2.6)
