/** A dev server that never reloads, so long renders are not interrupted. */
import { createServer } from 'vite'
const s = await createServer({ server: { port: +(process.env.PORT || 4181), strictPort: true, hmr: false, watch: null } })
await s.listen()
console.log('render server on 4181')
