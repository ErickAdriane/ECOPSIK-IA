import { useMemo, useState } from 'react'
import { Alert, Button, Container, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'

import { http } from '../api/client'

export default function CadastroPage() {
  const [fullName, setFullName] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [cpf, setCpf] = useState<string>('')
  const [ddd, setDdd] = useState<string>('')
  const [phone, setPhone] = useState<string>('')
  const [companyName, setCompanyName] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [passwordConfirm, setPasswordConfirm] = useState<string>('')

  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<boolean>(false)

  const dddOptions = useMemo(() => {
    return Array.from({ length: 100 }, (_, i) => String(i + 1))
  }, [])

  const canSubmit = useMemo(() => {
    return (
      fullName.trim().length > 0 &&
      email.trim().length > 0 &&
      cpf.trim().length > 0 &&
      ddd.trim().length > 0 &&
      phone.trim().length > 0 &&
      companyName.trim().length > 0 &&
      password.trim().length > 0 &&
      passwordConfirm.trim().length > 0 &&
      !loading
    )
  }, [fullName, email, cpf, ddd, phone, companyName, password, passwordConfirm, loading])

  const passwordStrengthError = useMemo(() => {
    const p = password
    if (!p) return null
    if (p.length < 10) return 'Mínimo de 10 caracteres'
    if (!/[A-Z]/.test(p)) return 'Precisa ter letra maiúscula'
    if (!/\d/.test(p)) return 'Precisa ter número'
    if (!/[^A-Za-z0-9]/.test(p)) return 'Precisa ter caractere especial'
    return null
  }, [password])

  async function onSubmit() {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      if (passwordStrengthError) {
        throw new Error(`Senha fraca: ${passwordStrengthError}`)
      }
      if (password !== passwordConfirm) {
        throw new Error('As senhas não conferem')
      }

      const { data } = await http.post(
        '/v1/admin/company-owners',
        {
          full_name: fullName.trim(),
          email: email.trim(),
          cpf: cpf.trim(),
          ddd: ddd.trim(),
          phone: phone.trim(),
          company_name: companyName.trim(),
          password: password.trim(),
        },
      )
      if (!data?.owner?.email) throw new Error('Resposta inválida do servidor')
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao cadastrar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Cadastro (Somente administradores do site)</Typography>

        {error && <Alert severity="error">{error}</Alert>}
        {success && (
          <Alert severity="success">
            Dono cadastrado com sucesso.
          </Alert>
        )}

        <Paper variant="outlined" sx={{ p: 3, bgcolor: 'background.paper' }}>
          <Stack spacing={2} component="form" autoComplete="off">
            <input style={{ display: 'none' }} name="fake-user" autoComplete="username" />
            <input style={{ display: 'none' }} name="fake-pass" autoComplete="new-password" type="password" />
            <TextField label="Nome completo" value={fullName} onChange={(e) => setFullName(e.target.value)} fullWidth required />
            <TextField
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              required
              autoComplete="off"
              name="company_owner_email"
            />
            <TextField label="CPF" value={cpf} onChange={(e) => setCpf(e.target.value)} fullWidth required />

            <Stack direction="row" spacing={2}>
              <TextField
                label="DDD"
                value={ddd}
                onChange={(e) => setDdd(e.target.value)}
                fullWidth
                required
                select
              >
                {dddOptions.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Telefone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                fullWidth
                required
              />
            </Stack>
            <TextField
              label="Nome da Empresa"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              fullWidth
              required
            />

            <TextField
              label="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              fullWidth
              required
              autoComplete="new-password"
              name="company_owner_password"
              error={!!passwordStrengthError}
              helperText={
                passwordStrengthError
                  ? `Senha forte requerida: ${passwordStrengthError}`
                  : 'Requisitos: Maiúscula, Número, Especial e mínimo 10 caracteres'
              }
            />

            <TextField
              label="Confirmar senha"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              type="password"
              fullWidth
              required
              autoComplete="new-password"
              name="company_owner_password_confirm"
              error={passwordConfirm.length > 0 && passwordConfirm !== password}
              helperText={
                passwordConfirm.length > 0 && passwordConfirm !== password ? 'As senhas não conferem' : undefined
              }
            />

            <Button variant="contained" disabled={!canSubmit} onClick={onSubmit}>
              {loading ? 'Cadastrando...' : 'Cadastrar dono de empresa'}
            </Button>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  )
}
