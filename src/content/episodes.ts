import { programmes, type ProgrammeSlug } from './programmes'
import { programmeVideos, thumbnailFor } from './youtube'

export type Episode = {
  id: string
  title: string
  label: string
  image: string
  programme?: ProgrammeSlug
  youtubeId?: string
  date?: string
}

export const featuredVideo: Episode = {
  id: 'launch',
  title: 'Kwambĩrĩria kwa Jamba TV',
  label: 'Kuuma Jamba TV',
  image: thumbnailFor('A7ZgEjhIb6s'),
  youtubeId: 'A7ZgEjhIb6s',
}

export const homeVideos: Episode[] = [
  {
    id: 'njera-1',
    programme: 'thingoini-cia-njera',
    label: 'Thingoinĩ cia Njera',
    title: 'Njohetwo njera maica riu ndina miaka 10 njera',
    image: thumbnailFor(programmeVideos.investigation),
    youtubeId: programmeVideos.investigation,
  },
  {
    id: 'kirema-1',
    programme: 'kirema',
    label: 'Kirema',
    title: 'Twanyitirwo na mùtumia wakwa giconoko kinene ma',
    image: thumbnailFor(programmeVideos.kirema),
    youtubeId: programmeVideos.kirema,
  },
  {
    id: 'news-1',
    programme: 'makihanika',
    label: 'Makĩhanĩka',
    title: 'Jamba Kwarahũka Makĩhanĩka Rũciinĩ',
    image: thumbnailFor(programmeVideos.news),
    youtubeId: programmeVideos.news,
  },
]

type Selection = [youtubeId: string, title: string, date?: string]

const selections: Record<ProgrammeSlug, Selection[]> = {
  kirema: [
    ['luHqVFpAEBQ', 'Bhangi ya my brother yũragithirie my mum'],
    ['ZqWckjNXSjo', 'Ciana ciamenera kĩĩ!'],
    ['Eb9CdyxEyXU', 'Ùyù nìwe babe yakwa!'],
  ],
  'thingoini-cia-njera': [
    ['8_k1j0AgM6c', 'Hurùka ùhoro mwana wakwa'],
    ['psHtybsVzlk', 'Kuuma nja ya bùrùri na kuohwo njera Kenya'],
    ['9E5RK_chnII', 'Ohirwo maica njera ndamùnyita ùtùkù!'],
  ],
  'wendo-express': [
    ['YSoVP8ZorkY', 'Nĩngwenda mũthuri'],
    ['W6WNRr-NUiQ', 'Ndĩrenda mũtumia figure 8!'],
    ['tdYhD2OkI64', 'Ndigĩaga ciana no nĩndĩrenda mũthuri'],
  ],
  makihanika: [
    ['dXHqNp6xT_M', 'Jamba Kwarahũka Makĩhanĩka Rũciinĩ', '2026-12-07'],
    ['s5M_H8Uw8TE', 'Jamba Kwarahũka Makĩhanĩka Rũciinĩ', '2026-12-09'],
    ['3XSkcPQeTYA', 'Jamba Gũtukithia Makĩhanĩka Thaa Ĩmwe'],
  ],
  'diaspora-atia': [
    ['c4aAoDvEi4w', 'Bangite kùraga mùtumia!'],
    ['j5ghdRCN4mc', 'Ndathiaga Japana kùgithùkanio nì mùhiki!'],
  ],
}

export const episodes: Episode[] = programmes.flatMap(({ slug, name }) =>
  selections[slug].map(([youtubeId, title, date]) => ({
    id: youtubeId, programme: slug, label: name, title, date,
    youtubeId, image: thumbnailFor(youtubeId),
  })),
)
