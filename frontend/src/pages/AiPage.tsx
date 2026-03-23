import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

import { getHealth, postTriage } from '../api/ecopsike'
import type { TriageResponse } from '../types/triage'

function riskColor(risk: string): 'default' | 'error' | 'warning' | 'success' {
  if (risk === 'high') return 'error'
  if (risk === 'medium') return 'warning'
  if (risk === 'low') return 'success'
  return 'default'
}

function signalLabel(signal: string): string {
  switch (signal) {
    case 'panic':
      return 'Pânico'
    case 'burnout':
      return 'Burnout / esgotamento'
    case 'self_harm':
      return 'Autoagressão / ideação suicida'
    case 'anxiety':
      return 'Ansiedade'
    case 'depression':
      return 'Depressão'
    case 'insomnia':
      return 'Insônia'
    default:
      return signal
  }
}

export default function AiPage() {
  const [healthLoading, setHealthLoading] = useState<boolean>(true)
  const [healthStatus, setHealthStatus] = useState<string>('unknown')
  const [healthError, setHealthError] = useState<string | null>(null)

  const [employeeId, setEmployeeId] = useState<string>('')
  const [freeText, setFreeText] = useState<string>('')

  const [triageLoading, setTriageLoading] = useState<boolean>(false)
  const [triageError, setTriageError] = useState<string | null>(null)
  const [triageResult, setTriageResult] = useState<TriageResponse | null>(null)

  const canSubmit = useMemo(() => {
    return employeeId.trim().length > 0 && freeText.trim().length > 0 && !triageLoading
  }, [employeeId, freeText, triageLoading])

  useEffect(() => {
    let mounted = true
    async function run() {
      setHealthLoading(true)
      setHealthError(null)
      try {
        const data = await getHealth()
        if (!mounted) return
        setHealthStatus(data.status ?? 'ok')
      } catch (err) {
        if (!mounted) return
        setHealthStatus('down')
        setHealthError(err instanceof Error ? err.message : 'Falha ao consultar /health')
      } finally {
        if (!mounted) return
        setHealthLoading(false)
      }
    }

    run()
    return () => {
      mounted = false
    }
  }, [])

  const onSubmit = useCallback(async () => {
    const employee_id = employeeId.trim()
    const free_text = freeText.trim()

    setTriageLoading(true)
    setTriageError(null)
    setTriageResult(null)

    try {
      const res = await postTriage({ employee_id, free_text })
      setTriageResult(res)
    } catch (err) {
      setTriageError(err instanceof Error ? err.message : 'Falha ao enviar triagem')
    } finally {
      setTriageLoading(false)
    }
  }, [employeeId, freeText])

  return (
    <Box>
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Stack spacing={2}>
          <Paper variant="outlined" sx={{ p: 3, bgcolor: 'background.paper' }}>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                <Typography variant="h5">Triagem (pré-avaliação)</Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  {healthLoading ? <CircularProgress size={16} /> : <Chip size="small" label={healthStatus} variant="outlined" />}
                </Stack>
              </Stack>

              <Typography variant="body2" color="text.secondary">
                Esta é uma triagem automatizada de apoio e não substitui avaliação clínica.
              </Typography>

              {healthError && (
                <Typography variant="body2" color="error">
                  {healthError}
                </Typography>
              )}

              <TextField
                label="Employee ID"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                inputProps={{ maxLength: 64 }}
                fullWidth
              />

              <TextField
                label="Relato"
                value={freeText}
                onChange={(e) => setFreeText(e.target.value)}
                multiline
                minRows={6}
                inputProps={{ maxLength: 5000 }}
                fullWidth
              />

              <Stack direction="row" spacing={2} alignItems="center">
                <Button variant="contained" onClick={onSubmit} disabled={!canSubmit}>
                  {triageLoading ? 'Enviando...' : 'Enviar triagem'}
                </Button>
                {triageLoading && <CircularProgress size={20} />}
              </Stack>

              {triageError && (
                <Typography variant="body2" color="error">
                  {triageError}
                </Typography>
              )}

              {triageResult && (
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                  <Stack spacing={1}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="subtitle1">Risco:</Typography>
                      <Chip size="small" label={triageResult.risk_level} color={riskColor(triageResult.risk_level)} />
                    </Stack>

                    <Typography variant="subtitle1">Recomendação</Typography>
                    <Typography variant="body2">{triageResult.recommendation}</Typography>

                    <Typography variant="subtitle1">Sinais</Typography>
                    {triageResult.signals.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        Nenhum sinal identificado.
                      </Typography>
                    ) : (
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        {triageResult.signals.map((s) => (
                          <Chip key={s} size="small" label={signalLabel(s)} variant="outlined" />
                        ))}
                      </Stack>
                    )}

                    <Typography variant="caption" color="text.secondary">
                      {triageResult.disclaimer}
                    </Typography>
                  </Stack>
                </Paper>
              )}
            </Stack>
          </Paper>
        </Stack>
      </Container>
    </Box>
  )
}
