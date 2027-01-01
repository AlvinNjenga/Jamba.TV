import {useEffect, useState} from 'react'
import {Button, Card, Flex, Stack, Text, TextInput} from '@sanity/ui'
import {set, setIfMissing, unset, useFormValue, type ObjectInputProps} from 'sanity'
import {currentMetadata, youtubeId, type Metadata} from './youtube'

export function SourceInput({value, onChange, readOnly, elementProps}: ObjectInputProps) {
  const url = String(value?.url ?? '')
  const id = youtubeId(url)
  const metadata = currentMetadata(url, useFormValue(['youtube']) as Metadata | undefined)
  const error = useFormValue(['lookupError']) as string | undefined
  const [requested, setRequested] = useState(false)
  useEffect(() => {
    setRequested(false)
  }, [metadata?.fetchedAt, error])
  useEffect(() => {
    if (!requested) return
    const timer = setTimeout(() => setRequested(false), 15000)
    return () => clearTimeout(timer)
  }, [requested])
  return <Stack gap={3}>
    <TextInput {...elementProps} value={url} readOnly={readOnly} placeholder="Paste a YouTube link"
      onChange={event => {
        const input = event.currentTarget.value.trim()
        const next = youtubeId(input)
        setRequested(false)
        onChange([setIfMissing({_type: 'youtubeSource'}), set(input, ['url']),
          next ? set(next, ['id']) : unset(['id'])])
      }}/>
    {id && <Card padding={3} border radius={2}>
      <Stack gap={3}>
        {metadata && <>
          {metadata.thumbnail && <img src={metadata.thumbnail} alt="" style={{width: '100%', maxWidth: 360, borderRadius: 4}}/>}
          <Text weight="semibold">{metadata.title}</Text>
          <Text size={1} muted>{metadata.channel} · {metadata.publishedAt.slice(0,10)} · YouTube</Text>
          {metadata.description && <details><summary>View YouTube description</summary>
            <p style={{whiteSpace: 'pre-wrap', overflowWrap: 'anywhere'}}>{metadata.description}</p></details>}
          <Text size={1} muted>Last updated {new Date(metadata.fetchedAt).toLocaleString()}</Text>
        </>}
        {error && <Text size={1}>{error}</Text>}
        {!metadata && !error && <Text size={1}>Waiting for YouTube. If the details don’t appear, retry or enter them below.</Text>}
        <Flex><Button type="button" text={requested ? 'Refreshing…' : 'Refresh from YouTube'} mode="ghost" disabled={readOnly || requested}
          onClick={() => {onChange(set(crypto.randomUUID(), ['request'])); setRequested(true)}}/></Flex>
      </Stack>
    </Card>}
  </Stack>
}
