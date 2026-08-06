import { createFileRoute } from '@tanstack/react-router'
import { dbGetPhoto } from '../../server/receiving.server.js'

export const Route = createFileRoute('/api/photos/$')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const key = params._splat
        if (!key) return new Response('Not found', { status: 404 })
        const photo = await dbGetPhoto(decodeURIComponent(key))
        if (!photo) return new Response('Not found', { status: 404 })
        return new Response(photo.data, {
          headers: {
            'Content-Type': photo.contentType,
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        })
      },
    },
  },
})
