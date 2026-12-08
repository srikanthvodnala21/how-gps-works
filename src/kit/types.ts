import type { ComponentType, LazyExoticComponent } from 'react'

/** Every scene receives the current narration step; scenes animate to match it. */
export interface SceneProps {
  step: number
}
export type Scene = LazyExoticComponent<ComponentType<SceneProps>>

export interface Question {
  q: string
  options: string[]
  answer: number
  explain: string
}

export interface Step {
  title: string
  body: string
}

export interface Chapter {
  id: string
  title: string
  /** One short line shown on cards. */
  summary: string
  minutes: number
  /** lucide icon name is not needed: an emoji-free short tag shown in the badge, e.g. "DNS". */
  tag: string
  sceneTitle: string
  sceneHint?: string
  scene: Scene
  /** The guided, animated walkthrough. The scene receives the index of the active step. */
  steps: Step[]
  /** Longer explanation below the scene. Paragraphs separated by blank lines; **bold** and `code` allowed. */
  deepDive: string
  keyPoints: string[]
  quiz: Question[]
}

export interface Course {
  id: string
  title: string
  /** Words of the title to colour with the gradient. */
  highlight: string
  tagline: string
  intro: string
  heroScene: Scene
  heroCaption: string
  chapters: Chapter[]
  /** Optional note shown in the footer (for example an independence disclaimer). */
  disclaimer?: string
  facts: { value: string; label: string }[]
}
