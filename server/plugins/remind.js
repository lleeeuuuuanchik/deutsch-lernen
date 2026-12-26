import { remind } from '../utils/push.js'
export default defineNitroPlugin((nitro) => {
  if (import.meta.prerender) return
  const t = setInterval(() => remind(), 60e3)
  nitro.hooks.hook('close', () => clearInterval(t))
})
