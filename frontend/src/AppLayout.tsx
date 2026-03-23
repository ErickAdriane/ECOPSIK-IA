import {
  AppBar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import InstagramIcon from '@mui/icons-material/Instagram'
import MenuIcon from '@mui/icons-material/Menu'
import HomeIcon from '@mui/icons-material/Home'
import LoginIcon from '@mui/icons-material/Login'
import PsychologyIcon from '@mui/icons-material/Psychology'
import HowToRegIcon from '@mui/icons-material/HowToReg'
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings'
import LogoutIcon from '@mui/icons-material/Logout'
import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'

import { getAccessToken, getTokenRole, clearAccessToken } from './auth/session'

export default function AppLayout() {
  const navigate = useNavigate()
  const location = useLocation()

  const isMobile = useMediaQuery('(max-width:600px)')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const token = getAccessToken()
  const role = getTokenRole()

  const isHome = location.pathname === '/'

  useEffect(() => {
    document.title = 'ECOPSIKÉ'
  }, [location.pathname])

  const whatsappHref = 'https://wa.me/556599266796'
  const instagramHref = 'https://www.instagram.com/ecopsike'

  const navItems = useMemo(() => {
    const items: Array<{ key: string; label: string; icon: ReactNode; onClick: () => void } | { key: string; divider: true }> = []

    items.push({
      key: 'home',
      label: 'Home',
      icon: <HomeIcon />,
      onClick: () => navigate('/'),
    })

    items.push({
      key: 'whatsapp',
      label: 'WhatsApp',
      icon: <WhatsAppIcon />,
      onClick: () => window.open(whatsappHref, '_blank', 'noopener,noreferrer'),
    })

    items.push({
      key: 'instagram',
      label: 'Instagram',
      icon: <InstagramIcon />,
      onClick: () => window.open(instagramHref, '_blank', 'noopener,noreferrer'),
    })

    items.push({ key: 'div1', divider: true })

    if (token) {
      items.push({
        key: 'ai',
        label: 'IA',
        icon: <PsychologyIcon />,
        onClick: () => navigate('/ai'),
      })
    } else {
      items.push({
        key: 'login',
        label: 'Login',
        icon: <LoginIcon />,
        onClick: () => navigate('/login'),
      })
    }

    items.push({
      key: 'cadastro',
      label: 'Cadastro',
      icon: <HowToRegIcon />,
      onClick: () => navigate('/cadastro'),
    })

    if (role === 'site_admin') {
      items.push({
        key: 'admins',
        label: 'Admins',
        icon: <AdminPanelSettingsIcon />,
        onClick: () => navigate('/admins'),
      })
      items.push({
        key: 'upload',
        label: 'Novo post',
        icon: <AddIcon />,
        onClick: () => navigate('/upload'),
      })
    }

    if (token) {
      items.push({
        key: 'logout',
        label: 'Sair',
        icon: <LogoutIcon />,
        onClick: () => {
          clearAccessToken()
          navigate('/')
        },
      })
    }

    return items
  }, [instagramHref, navigate, role, token, whatsappHref])

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="static" color="transparent" elevation={0}>
        <Toolbar sx={{ minHeight: 72, gap: 2 }}>
          <Typography
            variant="h5"
            sx={{
              letterSpacing: 1.1,
              fontWeight: 500,
              fontFamily: '"Cormorant Garamond", serif',
              color: 'primary.main',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              userSelect: 'none',
            }}
          >
            <Box
              component="span"
              className="notranslate"
              translate="no"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 32,
                height: 32,
                flex: '0 0 auto',
                lineHeight: 0,
              }}
            >
              <Box
                component="img"
                src="/logo-k.jpeg"
                alt="Logo ECOPSIKÉ"
                sx={{
                  width: 32,
                  height: 32,
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
            </Box>

            <span className="notranslate" translate="no">
              ECOPSIKÉ
            </span>
          </Typography>

          <Box sx={{ flexGrow: 1 }} />

          {isMobile ? (
            <>
              <IconButton aria-label="Abrir menu" onClick={() => setMobileMenuOpen(true)}>
                <MenuIcon />
              </IconButton>
              <Drawer
                anchor="right"
                open={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
                PaperProps={{ sx: { width: 280 } }}
              >
                <Box sx={{ p: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Menu
                  </Typography>
                </Box>
                <Divider />
                <List>
                  {navItems.map((item) => {
                    if ('divider' in item) {
                      return <Divider key={item.key} />
                    }
                    return (
                      <ListItemButton
                        key={item.key}
                        onClick={() => {
                          setMobileMenuOpen(false)
                          item.onClick()
                        }}
                      >
                        <ListItemIcon>{item.icon}</ListItemIcon>
                        <ListItemText primary={item.label} />
                      </ListItemButton>
                    )
                  })}
                </List>
              </Drawer>
            </>
          ) : null}

          {!isMobile && isHome ? (
            <Stack direction="row" spacing={1} alignItems="center">
              <IconButton
                aria-label="Contato via WhatsApp"
                color="primary"
                component="a"
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon />
              </IconButton>
              <IconButton
                aria-label="Ver Instagram"
                color="primary"
                component="a"
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon />
              </IconButton>
              <Button
                size="small"
                variant="contained"
                onClick={() => {
                  if (token) navigate('/ai')
                  else navigate('/login')
                }}
              >
                {token ? 'Área do Cliente' : 'Login'}
              </Button>
            </Stack>
          ) : !isMobile ? (
            <Stack direction="row" spacing={1} alignItems="center">
              <Button
                size="small"
                variant={location.pathname === '/' ? 'contained' : 'text'}
                onClick={() => navigate('/')}
              >
                Home
              </Button>

              <IconButton
                aria-label="Contato via WhatsApp"
                color="primary"
                component="a"
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon />
              </IconButton>
              <IconButton
                aria-label="Ver Instagram"
                color="primary"
                component="a"
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon />
              </IconButton>

              {token ? (
                <Button
                  size="small"
                  variant={location.pathname === '/ai' ? 'contained' : 'text'}
                  onClick={() => navigate('/ai')}
                >
                  IA
                </Button>
              ) : (
                <Button size="small" variant={location.pathname === '/login' ? 'contained' : 'text'} onClick={() => navigate('/login')}>
                  Login
                </Button>
              )}

              <Button
                size="small"
                variant={location.pathname === '/cadastro' ? 'contained' : 'text'}
                onClick={() => navigate('/cadastro')}
              >
                Cadastro
              </Button>

              {role === 'site_admin' ? (
                <Button
                  size="small"
                  variant={location.pathname === '/admins' ? 'contained' : 'text'}
                  onClick={() => navigate('/admins')}
                >
                  Admins
                </Button>
              ) : null}

              {token ? (
                <Button
                  size="small"
                  variant="text"
                  onClick={() => {
                    clearAccessToken()
                    navigate('/')
                  }}
                >
                  Sair
                </Button>
              ) : null}
              {role === 'site_admin' ? (
                <IconButton
                  aria-label="Novo post"
                  color={location.pathname === '/upload' ? 'primary' : 'default'}
                  onClick={() => navigate('/upload')}
                >
                  <AddIcon />
                </IconButton>
              ) : null}
            </Stack>
          ) : null}
        </Toolbar>
      </AppBar>

      <Container maxWidth={false} disableGutters>
        <Outlet />
      </Container>
    </Box>
  )
}
