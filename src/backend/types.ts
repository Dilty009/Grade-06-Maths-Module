import type { Arrival } from './arrival'

export interface StudentUser {
  role: 'student'
  id: string
  name: string
  number: number
  classCode: string
}
export interface TeacherUser {
  role: 'teacher'
  id: string
}
export type User = StudentUser | TeacherUser

export interface Progress {
  practical: string
  part: string
  stars: number
  /** The child's own rating, 1 to 5. 0 = not given. */
  feeling: number
  /** Mistakes over all the times the level was played. Missing for levels finished before this was counted. */
  mistakes?: number
  updatedAt: string
}

export interface ClassRoom {
  id: string
  name: string
  code: string
}
export interface Student {
  id: string
  number: number
  name: string
}
/** A country that the teacher opened early, for one child or for the whole class. */
export interface Opening {
  studentId: string | null
  country: number
}
export interface NewLogin {
  number: number
  name: string
  pin: string
}

/** `code` picks the Sinhala message shown to the person. */
export class BackendError extends Error {
  constructor(public code: 'bad-login' | 'offline' | 'confirm-email' | 'not-confirmed' | 'registered' | 'too-many' | 'weak-password' | 'failed') {
    super(code)
  }
}

export interface Backend {
  /** Trial mode keeps everything on this device. */
  trial: boolean
  restore(): Promise<User | null>
  loginStudent(classCode: string, number: number, pin: string): Promise<User>
  loginTeacher(email: string, password: string): Promise<User>
  signUpTeacher(email: string, password: string): Promise<User>
  /** How the page was opened. */
  arrival: Arrival
  /** Sends the confirmation email once more. */
  resendConfirmation(email: string): Promise<void>
  /** Emails a link that lets the teacher choose a new password. */
  sendReset(email: string): Promise<void>
  setPassword(password: string): Promise<void>
  logout(): Promise<void>

  myProgress(): Promise<Progress[]>
  saveProgress(rows: Progress[]): Promise<void>
  /** Numbers of the countries that the teacher opened for this child. */
  myOpenings(): Promise<number[]>

  classes(): Promise<ClassRoom[]>
  createClass(name: string): Promise<ClassRoom>
  students(classId: string): Promise<Student[]>
  addStudents(classId: string, names: string[]): Promise<NewLogin[]>
  resetPin(studentId: string): Promise<string>
  removeStudent(studentId: string): Promise<void>
  classProgress(classId: string): Promise<Record<string, Progress[]>>
  openings(classId: string): Promise<Opening[]>
  /** Opens a country, or takes that back. */
  setOpening(classId: string, opening: Opening, open: boolean): Promise<void>
}
