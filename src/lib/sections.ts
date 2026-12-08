import { sectionIds, type SectionId } from '../data/profile'

export interface SectionMeta {
  id: SectionId
  /** Two-digit HUD index, e.g. "03". */
  index: string
  /** Mono HUD label, e.g. "SKILLS". */
  label: string
}

const LABELS: Record<SectionId, string> = {
  hero: 'INTRO',
  about: 'STORY',
  skills: 'SKILLS',
  services: 'SERVICES',
  projects: 'PROJECTS',
  playground: 'PLAYGROUND',
  pipeline: 'PIPELINE',
  experience: 'JOURNEY',
  stack: 'STACK',
  contact: 'CONTACT',
}

/** Ordered section metadata for the HUD flip counter and section dots. */
export const SECTIONS: SectionMeta[] = sectionIds.map((id, i) => ({
  id,
  index: String(i + 1).padStart(2, '0'),
  label: LABELS[id],
}))

export function sectionMeta(id: string): SectionMeta {
  return SECTIONS.find((s) => s.id === id) ?? SECTIONS[0]
}
