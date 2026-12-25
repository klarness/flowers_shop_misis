import { defineConfig } from 'vite'
import products from './public/products.json'

function api(server) {
  server.middlewares.use('/api/bouquets', (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(products))
  })
}
export default defineConfig({
  base: './',
  plugins: [
    { name: 'catalog', configureServer: api, configurePreviewServer: api },
  ],
})
