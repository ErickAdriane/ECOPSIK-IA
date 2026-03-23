import { useEffect, useMemo, useState } from 'react'
import { Alert, Box, IconButton, Paper, Stack, Typography } from '@mui/material'
import RefreshIcon from '@mui/icons-material/Refresh'

import { listMedia } from '../api/media'
import type { MediaPost } from '../types/media'

function isVideo(url: string, mediaType?: string): boolean {
  if (mediaType === 'video') return true
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url)
}

export default function MediaFeed(props: {
  title?: string
  showRefresh?: boolean
}) {
  const { title = 'Feed', showRefresh = true } = props

  const [items, setItems] = useState<MediaPost[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const ordered = useMemo(() => {
    return [...items].sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
  }, [items])

  async function refresh() {
    setLoading(true)
    setError(null)
    try {
      const data = await listMedia()
      setItems(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar o feed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="h5">{title}</Typography>
        {showRefresh ? (
          <IconButton onClick={() => refresh()} disabled={loading} aria-label="Atualizar">
            <RefreshIcon />
          </IconButton>
        ) : null}
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      {ordered.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 3, bgcolor: 'background.paper' }}>
          <Typography variant="body2" color="text.secondary">
            Nenhum post ainda. Use o botão “+” no topo para enviar uma foto/vídeo.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {ordered.map((p) => (
            <Paper key={p.id} variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    {p.title}
                  </Typography>
                  {p.description ? (
                    <Typography variant="body2" color="text.secondary">
                      {p.description}
                    </Typography>
                  ) : null}
                  <Typography variant="caption" color="text.secondary">
                    {new Date(p.created_at).toLocaleString()}
                  </Typography>
                </Box>

                {isVideo(p.url, p.media_type) ? (
                  <Box>
                    <video controls style={{ width: '100%', borderRadius: 12 }} src={p.url} />
                  </Box>
                ) : (
                  <Box>
                    <img
                      alt={p.title}
                      src={p.url}
                      style={{ width: '100%', borderRadius: 12, display: 'block' }}
                    />
                  </Box>
                )}
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Stack>
  )
}
