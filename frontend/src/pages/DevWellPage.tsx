import { useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

import { getTokenRole } from '../auth/session'
import { getDevWellCapabilities, postDevWellAnalyze, postDevWellAnalyzeDemo, putDevWellCapabilities } from '../api/devwell'
import type { ArchitectureHeatmapNode, DevWellAnalyzeResponse, ModuleHotspot } from '../types/devwell'

function levelColor(level: 'low' | 'medium' | 'high'): 'success' | 'warning' | 'error' {
  if (level === 'high') return 'error'
  if (level === 'medium') return 'warning'
  return 'success'
}

export default function DevWellPage() {
  const role = getTokenRole()

  const [periodDays, setPeriodDays] = useState<number>(14)
  const [reopenedIssues, setReopenedIssues] = useState<number>(0)
  const [repeatedRefactors, setRepeatedRefactors] = useState<number>(0)
  const [prCommentCount, setPrCommentCount] = useState<number>(0)

  const [avgTasksInProgress, setAvgTasksInProgress] = useState<number>(0)
  const [contextSwitches, setContextSwitches] = useState<number>(0)
  const [hotfixCount, setHotfixCount] = useState<number>(0)

  const [hotspotModule, setHotspotModule] = useState<string>('')
  const [hotspotChurn, setHotspotChurn] = useState<number>(0)
  const [hotspotBugfixes, setHotspotBugfixes] = useState<number>(0)
  const [hotspotRework, setHotspotRework] = useState<number>(0)
  const [hotspots, setHotspots] = useState<ModuleHotspot[]>([])

  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<DevWellAnalyzeResponse | null>(null)
  const [capabilities, setCapabilities] = useState<{ definition: string; principles: string[]; capabilities_version: string } | null>(null)

  const [capEditVersion, setCapEditVersion] = useState<string>('')
  const [capEditDefinition, setCapEditDefinition] = useState<string>('')
  const [capEditPrinciples, setCapEditPrinciples] = useState<string>('')

  const canAddHotspot = useMemo(() => hotspotModule.trim().length > 0, [hotspotModule])

  async function onLoadCapabilities() {
    setLoading(true)
    setError(null)
    try {
      const c = await getDevWellCapabilities()
      setCapabilities({ definition: c.definition, principles: c.principles, capabilities_version: c.capabilities_version })

      setCapEditVersion(c.capabilities_version)
      setCapEditDefinition(c.definition)
      setCapEditPrinciples((c.principles ?? []).join('\n'))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar qualificações')
    } finally {
      setLoading(false)
    }
  }

  async function onSaveCapabilities() {
    if (role !== 'site_admin') return
    setLoading(true)
    setError(null)
    try {
      const principles = capEditPrinciples
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean)

      const updated = await putDevWellCapabilities({
        capabilities_version: capEditVersion.trim() || 'devwell',
        definition: capEditDefinition.trim() || '—',
        principles,
        metrics: {},
        outputs: {},
      })

      setCapabilities({
        definition: updated.definition,
        principles: updated.principles,
        capabilities_version: updated.capabilities_version,
      })

      setCapEditVersion(updated.capabilities_version)
      setCapEditDefinition(updated.definition)
      setCapEditPrinciples((updated.principles ?? []).join('\n'))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao salvar qualificações')
    } finally {
      setLoading(false)
    }
  }

  async function onAnalyze() {
    setLoading(true)
    setError(null)
    try {
      const r = await postDevWellAnalyze({
        period_days: periodDays,
        reopened_issues: reopenedIssues,
        repeated_refactors: repeatedRefactors,
        pr_comment_count: prCommentCount,
        avg_tasks_in_progress: avgTasksInProgress,
        context_switches: contextSwitches,
        hotfix_count: hotfixCount,
        hotspots,
      })
      setResult(r)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na análise')
    } finally {
      setLoading(false)
    }
  }

  async function onDemo() {
    setLoading(true)
    setError(null)
    try {
      const r = await postDevWellAnalyzeDemo()
      setResult(r)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na demo')
    } finally {
      setLoading(false)
    }
  }

  function addHotspot() {
    const h: ModuleHotspot = {
      module: hotspotModule.trim(),
      churn: hotspotChurn,
      bugfixes: hotspotBugfixes,
      rework: hotspotRework,
    }
    setHotspots((prev) => [...prev, h])
    setHotspotModule('')
    setHotspotChurn(0)
    setHotspotBugfixes(0)
    setHotspotRework(0)
  }

  function removeHotspot(idx: number) {
    setHotspots((prev) => prev.filter((_, i) => i !== idx))
  }

  const heatmapTop = useMemo(() => {
    const nodes = (result?.architecture_heatmap ?? []) as ArchitectureHeatmapNode[]
    return nodes.slice(0, 10)
  }, [result])

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Stack spacing={2.5}>
        <Stack spacing={0.5}>
          <Typography variant="h4">DevWell</Typography>
          <Typography variant="body1" sx={{ opacity: 0.85 }}>
            Detector de Dívida Técnica Emocional (DTE) — análise sistêmica (processo + arquitetura), sem foco em indivíduos.
          </Typography>
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}

        <Paper variant="outlined" sx={{ p: 3, bgcolor: 'background.paper' }}>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Período (dias)"
                type="number"
                value={periodDays}
                onChange={(e) => setPeriodDays(Number(e.target.value))}
                fullWidth
              />
              <Button variant="outlined" onClick={onLoadCapabilities} disabled={loading}>
                Qualificações
              </Button>
              {role === 'site_admin' ? (
                <Button variant="contained" onClick={onDemo} disabled={loading}>
                  Demo
                </Button>
              ) : null}
            </Stack>

            {capabilities ? (
              <Box>
                <Typography variant="subtitle2" sx={{ opacity: 0.9 }}>
                  v{capabilities.capabilities_version}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.85, mt: 0.5 }}>
                  {capabilities.definition}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                  {capabilities.principles.map((p) => (
                    <Chip key={p} label={p} size="small" variant="outlined" />
                  ))}
                </Stack>
              </Box>
            ) : null}

            {role === 'site_admin' ? (
              <Box>
                <Divider sx={{ my: 1.5 }} />
                <Typography variant="subtitle1">Treinamento (admin)</Typography>
                <Typography variant="body2" sx={{ opacity: 0.85 }}>
                  Atualize as qualificações do DevWell (persistidas no backend). Isso muda a base conceitual que o sistema expõe.
                </Typography>

                <Stack spacing={2} sx={{ mt: 1.5 }}>
                  <TextField
                    label="Versão"
                    value={capEditVersion}
                    onChange={(e) => setCapEditVersion(e.target.value)}
                    fullWidth
                  />
                  <TextField
                    label="Definição"
                    value={capEditDefinition}
                    onChange={(e) => setCapEditDefinition(e.target.value)}
                    fullWidth
                    multiline
                    minRows={3}
                  />
                  <TextField
                    label="Princípios (1 por linha)"
                    value={capEditPrinciples}
                    onChange={(e) => setCapEditPrinciples(e.target.value)}
                    fullWidth
                    multiline
                    minRows={4}
                  />

                  <Stack direction="row" spacing={1}>
                    <Button variant="outlined" onClick={onLoadCapabilities} disabled={loading}>
                      Recarregar
                    </Button>
                    <Button variant="contained" onClick={onSaveCapabilities} disabled={loading}>
                      {loading ? 'Salvando...' : 'Salvar Qualificações'}
                    </Button>
                  </Stack>
                </Stack>
              </Box>
            ) : null}

            <Divider />

            <Typography variant="h6">Métricas</Typography>

            <Stack spacing={2}>
              <Typography variant="subtitle1">IFT — Frustração Técnica</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField label="Reaberturas" type="number" value={reopenedIssues} onChange={(e) => setReopenedIssues(Number(e.target.value))} fullWidth />
                <TextField label="Refatorações repetidas" type="number" value={repeatedRefactors} onChange={(e) => setRepeatedRefactors(Number(e.target.value))} fullWidth />
                <TextField label="Comentários em PRs" type="number" value={prCommentCount} onChange={(e) => setPrCommentCount(Number(e.target.value))} fullWidth />
              </Stack>

              <Typography variant="subtitle1">ISC — Sobrecarga Cognitiva</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField label="Tarefas simultâneas (média)" type="number" value={avgTasksInProgress} onChange={(e) => setAvgTasksInProgress(Number(e.target.value))} fullWidth />
                <TextField label="Trocas de contexto" type="number" value={contextSwitches} onChange={(e) => setContextSwitches(Number(e.target.value))} fullWidth />
                <TextField label="Hotfixes" type="number" value={hotfixCount} onChange={(e) => setHotfixCount(Number(e.target.value))} fullWidth />
              </Stack>

              <Typography variant="subtitle1">IAA — Hotspots</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField label="Módulo" value={hotspotModule} onChange={(e) => setHotspotModule(e.target.value)} fullWidth />
                <TextField label="Churn" type="number" value={hotspotChurn} onChange={(e) => setHotspotChurn(Number(e.target.value))} fullWidth />
                <TextField label="Bugfixes" type="number" value={hotspotBugfixes} onChange={(e) => setHotspotBugfixes(Number(e.target.value))} fullWidth />
                <TextField label="Retrabalho" type="number" value={hotspotRework} onChange={(e) => setHotspotRework(Number(e.target.value))} fullWidth />
              </Stack>

              <Stack direction="row" spacing={1}>
                <Button variant="outlined" onClick={addHotspot} disabled={!canAddHotspot || loading}>
                  Adicionar hotspot
                </Button>
                <Box sx={{ flexGrow: 1 }} />
                <Button variant="contained" onClick={onAnalyze} disabled={loading}>
                  {loading ? 'Analisando...' : 'Analisar'}
                </Button>
              </Stack>

              {hotspots.length ? (
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.default' }}>
                  <Stack spacing={1}>
                    {hotspots.map((h, idx) => (
                      <Stack key={`${h.module}-${idx}`} direction="row" spacing={1} alignItems="center">
                        <Chip label={h.module} />
                        <Typography variant="body2" sx={{ opacity: 0.85 }}>
                          churn={h.churn} bugfixes={h.bugfixes} rework={h.rework}
                        </Typography>
                        <Box sx={{ flexGrow: 1 }} />
                        <Button size="small" variant="text" onClick={() => removeHotspot(idx)}>
                          remover
                        </Button>
                      </Stack>
                    ))}
                  </Stack>
                </Paper>
              ) : null}
            </Stack>
          </Stack>
        </Paper>

        {result ? (
          <Paper variant="outlined" sx={{ p: 3, bgcolor: 'background.paper' }}>
            <Stack spacing={2}>
              <Typography variant="h6">Resultado</Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                {([
                  { label: 'DTE', v: result.dte },
                  { label: 'IFT', v: result.ift },
                  { label: 'ISC', v: result.isc },
                  { label: 'IAA', v: result.iaa },
                ] as const).map((it) => (
                  <Paper key={it.label} variant="outlined" sx={{ p: 2, flex: 1, bgcolor: 'background.default' }}>
                    <Stack spacing={1}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="subtitle1">{it.label}</Typography>
                        <Chip size="small" color={levelColor(it.v.level)} label={it.v.level.toUpperCase()} />
                      </Stack>
                      <Typography variant="h4" sx={{ lineHeight: 1 }}>
                        {it.v.score}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.85 }}>
                        {it.v.signals.length ? it.v.signals.join(', ') : 'sem sinais'}
                      </Typography>
                    </Stack>
                  </Paper>
                ))}
              </Stack>

              {result.alerts.length ? (
                <Box>
                  <Typography variant="subtitle1">Alertas</Typography>
                  <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                    {result.alerts.map((a) => (
                      <Typography key={a} variant="body2">
                        - {a}
                      </Typography>
                    ))}
                  </Stack>
                </Box>
              ) : null}

              {result.recommendations.length ? (
                <Box>
                  <Typography variant="subtitle1">Recomendações</Typography>
                  <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                    {result.recommendations.map((r) => (
                      <Typography key={r} variant="body2">
                        - {r}
                      </Typography>
                    ))}
                  </Stack>
                </Box>
              ) : null}

              {result.sprint_simulation ? (
                <Box>
                  <Typography variant="subtitle1">Simulador de Sprint Saudável</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.85, mt: 0.25 }}>
                    Risco de sobrecarga: {result.sprint_simulation.overload_risk_percent}% — {result.sprint_simulation.summary}
                  </Typography>
                  {result.sprint_simulation.suggestions?.length ? (
                    <Stack spacing={0.5} sx={{ mt: 0.75 }}>
                      {result.sprint_simulation.suggestions.map((s) => (
                        <Typography key={s} variant="body2">
                          - {s}
                        </Typography>
                      ))}
                    </Stack>
                  ) : null}
                </Box>
              ) : null}

              {result.chronic_urgency ? (
                <Box>
                  <Typography variant="subtitle1">Detector de Urgência Crônica</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.85, mt: 0.25 }}>
                    {result.chronic_urgency.detected ? 'Detectado' : 'Não detectado'} — {result.chronic_urgency.summary}
                  </Typography>
                  {result.chronic_urgency.signals?.length ? (
                    <Typography variant="body2" sx={{ opacity: 0.85, mt: 0.5 }}>
                      Sinais: {result.chronic_urgency.signals.join(', ')}
                    </Typography>
                  ) : null}
                </Box>
              ) : null}

              {heatmapTop.length ? (
                <Box>
                  <Typography variant="subtitle1">Mapa Térmico Emocional da Arquitetura (top)</Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                    {heatmapTop.map((n) => (
                      <Chip
                        key={n.module}
                        label={`${n.module}: ${n.score}`}
                        size="small"
                        color={levelColor(n.level)}
                        variant="outlined"
                        sx={{ mb: 1 }}
                      />
                    ))}
                  </Stack>
                </Box>
              ) : null}

              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                {result.disclaimer}
              </Typography>
            </Stack>
          </Paper>
        ) : null}
      </Stack>
    </Container>
  )
}
