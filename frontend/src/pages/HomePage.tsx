import { useEffect, useMemo, useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import { Box, Card, CardContent, Chip, Container, IconButton, Paper, Stack, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'

import { listMedia } from '../api/media'
import type { MediaPost } from '../types/media'
import { getTokenRole } from '../auth/session'

export default function HomePage() {
  const navigate = useNavigate()
  const role = getTokenRole()

  const [media, setMedia] = useState<MediaPost[]>([])
  const [mediaLoading, setMediaLoading] = useState<boolean>(true)
  const [mediaError, setMediaError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function run() {
      setMediaLoading(true)
      setMediaError(null)
      try {
        const items = await listMedia()
        if (!mounted) return
        setMedia(items)
      } catch (err) {
        if (!mounted) return
        setMediaError(err instanceof Error ? err.message : 'Falha ao carregar galeria')
      } finally {
        if (!mounted) return
        setMediaLoading(false)
      }
    }

    run()
    return () => {
      mounted = false
    }
  }, [])

  const sortedMedia = useMemo(() => {
    return [...media].sort((a, b) => {
      const da = new Date(a.created_at).getTime()
      const db = new Date(b.created_at).getTime()
      return db - da
    })
  }, [media])

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
      <Stack spacing={{ xs: 4, md: 6 }}>
        <Stack spacing={1} sx={{ textAlign: 'center' }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              letterSpacing: 1,
              fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
              lineHeight: { xs: 1.2, md: 1.1 },
            }}
          >
            Psicologia organizacional aplicada ao agora.
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Exclusivo para clientes cadastrados: triagem assistida por IA, protocolos e recursos de gestão humana.
          </Typography>
        </Stack>

        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, bgcolor: 'background.paper' }}>
          <Stack spacing={2}>
            <Stack spacing={0.5}>
              <Typography variant="h6">Vitrine</Typography>
              <Typography variant="body2" color="text.secondary">
                Deslize para conhecer as frentes de atuação.
              </Typography>
            </Stack>

            <Box
              sx={{
                display: 'flex',
                gap: 2,
                overflowX: 'auto',
                pb: 1,
                scrollSnapType: 'x mandatory',
                '&::-webkit-scrollbar': { height: 8 },
                '&::-webkit-scrollbar-thumb': { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 8 },
              }}
            >
              {[
                {
                  title: 'Triagem e encaminhamento',
                  desc: 'Sinais de risco, recomendações e trilhas de cuidado com linguagem corporativa.',
                  tags: ['IA', 'Saúde mental', 'Risco'],
                },
                {
                  title: 'Diagnóstico organizacional',
                  desc: 'Leituras rápidas de clima, sobrecarga, conflitos e fragilidades de processo.',
                  tags: ['Clima', 'Cultura', 'Processos'],
                },
                {
                  title: 'Protocolos e governança',
                  desc: 'Fluxos práticos para incidentes, acolhimento, comunicação e acompanhamento.',
                  tags: ['RH', 'Compliance', 'Rituais'],
                },
                {
                  title: 'Educação e prevenção',
                  desc: 'Conteúdo e orientações para lideranças com foco em prevenção e consistência.',
                  tags: ['Liderança', 'Prevenção', 'Treinamento'],
                },
              ].map((item) => (
                <Card
                  key={item.title}
                  variant="outlined"
                  sx={{
                    minWidth: { xs: 260, sm: 320 },
                    scrollSnapAlign: 'start',
                    bgcolor: 'background.default',
                  }}
                >
                  <CardContent>
                    <Stack spacing={1}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {item.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.desc}
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, pt: 1 }}>
                        {item.tags.map((t) => (
                          <Chip key={t} label={t} size="small" />
                        ))}
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Stack>
        </Paper>

        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, bgcolor: 'background.paper' }}>
          <Stack spacing={2}>
            <Typography variant="h6">Missão, visão e valores</Typography>

            <Stack spacing={1}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Missão
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Apoiar empresas e pessoas com ferramentas práticas de psicologia organizacional, promovendo cuidado, desempenho sustentável e decisões responsáveis.
              </Typography>
            </Stack>

            <Stack spacing={1}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Visão
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ser referência em protocolos modernos de saúde mental no trabalho — com tecnologia, sensibilidade e rigor.
              </Typography>
            </Stack>

            <Stack spacing={1}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Valores
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ética, confidencialidade, ciência aplicada, respeito, consistência, prevenção e responsabilidade social.
              </Typography>
            </Stack>
          </Stack>
        </Paper>

        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, bgcolor: 'background.paper' }}>
          <Stack spacing={2}>
            <Typography variant="h6">Ferramentas que utilizamos</Typography>
            <Stack spacing={1}>
              <Typography variant="body2" color="text.secondary">
                IA de triagem para apoiar decisões, com protocolos e critérios claros.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Rotinas de acompanhamento, registro e indicadores para reduzir improviso.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Conteúdos e trilhas para lideranças, com foco em prevenção e comunicação assertiva.
              </Typography>
            </Stack>
          </Stack>
        </Paper>

        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, bgcolor: 'background.paper' }}>
          <Stack spacing={1.5}>
            <Typography variant="h6">Sobre a crise trabalhista atual</Typography>
            <Typography variant="body2" color="text.secondary">
              O cenário atual mistura excesso de demandas, fragilidade de vínculos, adoecimento silencioso e insegurança financeira.
              Em muitos casos, o trabalhador enfrenta burocracias, afastamentos e dúvidas sobre INSS — e isso não é apenas “um problema administrativo”.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Se você percebe sua sensibilidade e valor no dia a dia do trabalho, isso não acontece ao acaso — é quase instintivo.
              Aqui, nós tratamos o tema com seriedade: sinais, contexto, encaminhamento e cuidado.
            </Typography>
          </Stack>
        </Paper>

        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, bgcolor: 'background.paper' }}>
          <Stack spacing={2}>
            <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
              <Stack spacing={0.5}>
                <Typography variant="h6">Galeria</Typography>
                <Typography variant="body2" color="text.secondary">
                  Rolável, estilo Instagram.
                </Typography>
              </Stack>

              {role === 'site_admin' ? (
                <IconButton aria-label="Postar" color="primary" onClick={() => navigate('/upload')}>
                  <AddIcon />
                </IconButton>
              ) : null}
            </Stack>

            {mediaLoading ? (
              <Typography variant="body2" color="text.secondary">
                Carregando...
              </Typography>
            ) : mediaError ? (
              <Typography variant="body2" color="error">
                {mediaError}
              </Typography>
            ) : sortedMedia.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Ainda não há posts.
              </Typography>
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  gap: 2,
                  overflowX: 'auto',
                  pb: 1,
                  scrollSnapType: 'x mandatory',
                  '&::-webkit-scrollbar': { height: 8 },
                  '&::-webkit-scrollbar-thumb': { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 8 },
                }}
              >
                {role === 'site_admin' ? (
                  <Card
                    variant="outlined"
                    onClick={() => navigate('/upload')}
                    sx={{
                      minWidth: { xs: 260, sm: 320 },
                      scrollSnapAlign: 'start',
                      bgcolor: 'background.default',
                      borderStyle: 'dashed',
                      cursor: 'pointer',
                      overflow: 'hidden',
                      '&:hover': { borderColor: 'primary.main' },
                    }}
                  >
                    <Stack
                      alignItems="center"
                      justifyContent="center"
                      spacing={1}
                      sx={{ width: '100%', aspectRatio: '1 / 1', p: 2 }}
                    >
                      <AddIcon fontSize="large" />
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        Novo post
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                        Postar foto ou vídeo
                      </Typography>
                    </Stack>
                  </Card>
                ) : null}
                {sortedMedia.map((post) => (
                  <Card
                    key={post.id}
                    variant="outlined"
                    sx={{
                      minWidth: { xs: 260, sm: 320 },
                      scrollSnapAlign: 'start',
                      bgcolor: 'background.default',
                      overflow: 'hidden',
                    }}
                  >
                    <Box sx={{ width: '100%', aspectRatio: '1 / 1', bgcolor: 'black' }}>
                      {post.media_type === 'video' ? (
                        <Box
                          component="video"
                          src={post.url}
                          controls
                          preload="metadata"
                          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      ) : (
                        <Box
                          component="img"
                          src={post.url}
                          alt={post.title}
                          loading="lazy"
                          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      )}
                    </Box>

                    <CardContent>
                      <Stack spacing={0.75}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {post.title}
                        </Typography>
                        {post.description ? (
                          <Typography variant="body2" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {post.description}
                          </Typography>
                        ) : null}
                      </Stack>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Stack>
        </Paper>
      </Stack>
    </Container>
  )
}
