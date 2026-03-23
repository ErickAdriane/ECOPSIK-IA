import { useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import { useNavigate } from 'react-router-dom'

import { uploadMedia } from '../api/media'

export default function UploadPage() {
  const navigate = useNavigate()

  const [title, setTitle] = useState<string>('')
  const [description, setDescription] = useState<string>('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const canSubmit = useMemo(() => {
    return title.trim().length > 0 && !!file && !loading
  }, [title, file, loading])

  async function onSubmit() {
    if (!file) return

    setLoading(true)
    setError(null)

    try {
      await uploadMedia({
        file,
        title: title.trim(),
        description: description.trim() ? description.trim() : undefined,
      })
      navigate('/feed')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao enviar arquivo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Novo Post</Typography>

        {error && <Alert severity="error">{error}</Alert>}

        <Paper variant="outlined" sx={{ p: 3, bgcolor: 'background.paper' }}>
          <Stack spacing={2}>
            <TextField
              label="Título"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              inputProps={{ maxLength: 120 }}
              fullWidth
            />

            <TextField
              label="Descrição (opcional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              inputProps={{ maxLength: 1000 }}
              multiline
              minRows={3}
              fullWidth
            />

            <Box>
              <Button variant="outlined" component="label" startIcon={<CloudUploadIcon />}>
                Selecionar arquivo
                <input
                  hidden
                  type="file"
                  accept="image/*,video/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null
                    setFile(f)
                  }}
                />
              </Button>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {file ? file.name : 'Nenhum arquivo selecionado.'}
              </Typography>
            </Box>

            <Button variant="contained" disabled={!canSubmit} onClick={onSubmit}>
              {loading ? 'Enviando...' : 'Publicar'}
            </Button>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  )
}
