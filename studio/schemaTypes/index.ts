import type {SchemaTypeDefinition} from 'sanity'

import {programme} from './programme'
import {homepage} from './homepage'
import {video, youtubeSource, youtubeMetadata} from './video'

export const schemaTypes: SchemaTypeDefinition[] = [programme, video, homepage, youtubeSource, youtubeMetadata]
