import { useMemo, useState } from 'react'
import { Alert, Button, Container, Paper, Stack, TextField, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'

import { http } from '../api/client'
import { getTokenRole } from '../auth/session'

export default function AdminsPage() {
  const navigate = useNavigate()
  const role = getTokenRole()

  const [adminKey, setAdminKey] = useState<string>('')
  const [fullName, setFullName] = useState<string>('')
  const [email, setEmail] = useState<string>('')

  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [tempPassword, setTempPassword] = useState<string | null>(null)

  const canSubmit = useMemo(() => {
    const hasAuth = role === 'site_admin' || adminKey.trim().length > 0
    return hasAuth && fullName.trim().length > 0 && email.trim().length > 0 && !loading
  }, [role, adminKey, fullName, email, loading])

  async function onSubmit() {
    setLoading(true)
    setError(null)
    setTempPassword(null)

    try {
      const { data } = await http.post(
        '/v1/admin/site-admins',
        {
          full_name: fullName.trim(),
          email: email.trim(),
        },
        adminKey.trim().length > 0
          ? {
              headers: {
                'X-Admin-Key': adminKey.trim(),
              },
            }
          : undefined,
      )

      const pwd: string | undefined = data?.temp_password
      if (!pwd) throw new Error('Senha temporária não retornada pelo servidor')
      setTempPassword(pwd)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao cadastrar admin')
    } finally {
      setLoading(false)
    }
  }

  if (role !== 'site_admin') {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Paper variant="outlined" sx={{ p: 3, bgcolor: 'background.paper' }}>
          <Stack spacing={2}>
            <Typography variant="h6">Acesso restrito</Typography>
            <Typography variant="body2" color="text.secondary">
              Faça login como administrador do site para cadastrar outros administradores.
            </Typography>
            <Button variant="contained" onClick={() => navigate('/admin/login')}>
              Ir para login de admin
            </Button>
          </Stack>
        </Paper>
      </Container>
    )
  }

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Administradores do site</Typography>

        {error && <Alert severity="error">{error}</Alert>}
        {tempPassword && (
          <Alert severity="success">
            Administrador criado com sucesso. Senha temporária: <b>{tempPassword}</b>
          </Alert>
        )}

        <Paper variant="outlined" sx={{ p: 3, bgcolor: 'background.paper' }}>
          <Stack spacing={2}>
            <TextField
              label="Chave do Admin (opcional)"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              fullWidth
            />

            <TextField label="Nome completo" value={fullName} onChange={(e) => setFullName(e.target.value)} fullWidth required />
            <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth required />

            <Button variant="contained" disabled={!canSubmit} onClick={onSubmit}>
              {loading ? 'Cadastrando...' : 'Cadastrar administrador'}
            </Button>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  )
}
