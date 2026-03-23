import { Container } from '@mui/material'

import MediaFeed from '../components/MediaFeed'

export default function FeedPage() {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <MediaFeed title="Feed" showRefresh />
    </Container>
  )
}
