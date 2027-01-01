import {test} from 'node:test'
import assert from 'node:assert/strict'
import {currentMetadata, programmeSlug, youtubeId} from '../../schemaTypes/youtube.ts'
import {refresh} from '../functions/shared.ts'

const id = 'A7ZgEjhIb6s'
const url = 'https://youtu.be/' + id
test('canonical video ID, even with sharing parameters', () => {
  for (const prefix of ['youtu.be/', 'www.youtube.com/watch?v=', 'm.youtube.com/shorts/', 'youtube.com/live/', 'www.youtube-nocookie.com/embed/']) {
    assert.equal(youtubeId('https://' + prefix + id), id)
  }
  assert.equal(youtubeId(url + '?si=123'), id)
  for (const bad of ['https://youtu.be/bad', url + '/extra', url.replace('youtu.be','youtu.be.invalid'), 'not a URL']) {
    assert.equal(youtubeId(bad), undefined)
  }
})
test('existing programme routes are stable', () => {
  assert.deepEqual(['Thingoinĩ cia Njera','Makĩhanĩka','Kirema','Diaspora Atìa','Wendo Express'].map(programmeSlug),
    ['thingoini-cia-njera','makihanika','kirema','diaspora-atia','wendo-express'])
})
test('ignore expired data and previous video metadata', () => {
  const data = {id, fetchedAt: new Date().toISOString()}
  assert.equal(currentMetadata(url, data), data)
  assert.equal(currentMetadata('https://youtu.be/llczfAe92xY', data), undefined)
  assert.equal(currentMetadata(url, {...data, fetchedAt:'2000-01-01'}), undefined)
})

test('import, refresh failure and removal never overwrite editorial fields', async t => {
  const doc = {_id:'drafts.test',_rev:'123',source:{url},title:'Local',description:'Editorial'}
  const patch = {ifRevisionId(rev){assert.equal(rev, doc._rev);return this},
    set(data){Object.assign(doc,data);return this},unset(keys){keys.forEach(k=>delete doc[k]);return this}}
  const client = {patch:()=>patch,transaction:()=>({patch(){},async commit(){}})}
  const original = process.env.YOUTUBE_API_KEY
  process.env.YOUTUBE_API_KEY = 'fixture'
  t.after(()=>{if(original) process.env.YOUTUBE_API_KEY=original;else delete process.env.YOUTUBE_API_KEY})
  const api = t.mock.method(globalThis, 'fetch', async () => Response.json({items:[{id,
    snippet:{title:'Original',description:'Details',publishedAt:'2020-01-01',thumbnails:{high:{url:'image'}}}}]}))
  await refresh(client,[doc])
  assert.equal(doc.youtube.thumbnail,'image')
  assert.equal(doc.youtube.title,'Original')
  api.mock.mockImplementation(async()=>new Response(null,{status:503}))
  await refresh(client,[doc])
  assert.ok(doc.lookupError)
  assert.ok(doc.youtube)
  doc.youtube.fetchedAt='2000-01-01'
  await refresh(client,[doc])
  assert.equal(doc.youtube,undefined)
  api.mock.mockImplementation(async()=>Response.json({items:[]}))
  await refresh(client,[doc])
  assert.match(doc.lookupError,/unavailable/)
  assert.equal(doc.title,'Local')
  assert.equal(doc.description,'Editorial')
})

test('revision conflicts preserve simultaneous edits and ignore replaced URLs', async t => {
  const original = process.env.YOUTUBE_API_KEY
  process.env.YOUTUBE_API_KEY = 'fixture'
  t.after(()=>{if(original) process.env.YOUTUBE_API_KEY=original;else delete process.env.YOUTUBE_API_KEY})
  t.mock.method(globalThis, 'fetch', async () => Response.json({items:[{id,
    snippet:{title:'Original',description:'Details',publishedAt:'2020-01-01',thumbnails:{high:{url:'image'}}}}]}))
  for (const changed of [true, false]) {
    const doc = {_id:'drafts.test',_rev:'a',source:{url}}
    const updated = {...doc, _rev:'b', title:'Changed', source:{url:changed ? 'https://youtu.be/llczfAe92xY' : url}}
    const revisions = []
    const client = {
      patch:()=>({ifRevisionId(rev){revisions.push(rev);return this},set(){return this},unset(){return this}}),
      transaction:()=>({patch(){},async commit(){if(revisions.length===1)throw Object.assign(new Error(),{statusCode:409})}}),
      getDocuments:async()=>[updated],
    }
    await refresh(client,[doc])
    assert.deepEqual(revisions, changed ? ['a'] : ['a','b'])
  }
})
