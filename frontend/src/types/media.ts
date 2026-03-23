export type MediaType = 'image' | 'video'

export type MediaPost = {
  id: string
  title: string
  description?: string | null
  media_type: MediaType
  url: string
  created_at: string
}
