import { useMemo, useState } from 'react'
import { Alert, Button, Container, Paper, Stack, TextField, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'

import { http } from '../api/client'
import { setAccessToken } from '../auth/session'

export default function LoginPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const canSubmit = useMemo(() => {
    return email.trim().length > 0 && password.trim().length > 0 && !loading
  }, [email, password, loading])

  async function onSubmit() {
    setLoading(true)
    setError(null)
    try {
      const { data } = await http.post('/v1/auth/login', {
        email: email.trim(),
        password: password.trim(),
      })
      const token: string | undefined = data?.access_token
      if (!token) throw new Error('Token não retornado pelo servidor')
      setAccessToken(token)
      navigate('/ai')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha no login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Login (Donos de empresa)</Typography>

        {error && <Alert severity="error">{error}</Alert>}

        <Paper variant="outlined" sx={{ p: 3, bgcolor: 'background.paper' }}>
          <Stack spacing={2}>
            <TextField label="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth />
            <TextField
              label="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              fullWidth
            />

            <Button variant="contained" disabled={!canSubmit} onClick={onSubmit}>
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  )
}
