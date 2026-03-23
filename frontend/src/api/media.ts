import { http } from './client'
import type { MediaPost } from '../types/media'

export async function listMedia(): Promise<MediaPost[]> {
  const { data } = await http.get('/v1/media')
  return data
}

export async function uploadMedia(payload: {
  file: File
  title: string
  description?: string
}): Promise<MediaPost> {
  const form = new FormData()
  form.append('file', payload.file)
  form.append('title', payload.title)
  if (payload.description) form.append('description', payload.description)

  const { data } = await http.post('/v1/media/upload', form, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  return data
}
