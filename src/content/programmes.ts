import { programmeVideos, thumbnailFor } from './youtube'

export const programmes = [
  {
    slug: 'thingoini-cia-njera',
    name: 'Thingoinĩ cia Njera',
    category: 'Mĩario ya ũthuthuria',
    description: 'Andũ arĩa marĩ njera maratwĩra ng’ano ciao, kĩrĩa kĩamatwarire kuo, na ũrĩa matũũraga kũu.',
    image: thumbnailFor(programmeVideos.investigation),
    alt: 'Simon Kibe akĩaranĩria mugeni ũrĩa ũikarĩte hakuhĩ nake',
    tone: 'documentary',
  },
  {
    slug: 'kirema',
    name: 'Kirema',
    category: 'Ũtũũrania na mĩciĩ',
    description: 'Tũraranĩria ũtũũrania, ũhiki, mĩciĩ na mathĩna marĩa andũ makoragwo namo.',
    image: thumbnailFor(programmeVideos.kirema),
    alt: 'Simon Kibe akĩaria na mugeni mũgũnda-inĩ',
    tone: 'conversation',
  },
  {
    slug: 'makihanika',
    name: 'Makĩhanĩka',
    category: 'Ũhoro wa o mũthenya',
    description: 'Tabarĩra ya Jamba TV ya o mũthenya, ĩkũrehera ũhoro ũrĩa wa bata kuuma kũndũ guothe Kenya.',
    image: thumbnailFor(programmeVideos.news),
    alt: 'Mũario wa Jamba Kwarahũka akĩaria na maikorofoni',
    tone: 'bulletin',
  },
  {
    slug: 'diaspora-atia',
    name: 'Diaspora Atìa',
    category: 'Ũtũũro nja ya Kenya',
    description: 'Thikĩrĩria ng’ano cia andũ arĩa matũũraga nja ya Kenya na maũndũ marĩa makoranaga namo.',
    image: thumbnailFor('c4aAoDvEi4w'),
    alt: '',
    tone: 'documentary',
  },
  {
    slug: 'wendo-express',
    name: 'Wendo Express',
    category: 'Wendo na ũhiki',
    description: 'Menya andũ arĩa maracaria wendwa na ũrĩa mendaga mũtumia kana mũthuri wa matukũ mao.',
    image: thumbnailFor('YSoVP8ZorkY'),
    alt: '',
    tone: 'conversation',
  },
] as const

export type Programme = (typeof programmes)[number]
export type ProgrammeSlug = Programme['slug']
