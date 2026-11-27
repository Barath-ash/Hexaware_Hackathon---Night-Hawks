
import app from './app.js'
import { env } from './config/env.js'

app.listen(env.PORT, '127.0.0.1', () => {
  console.log('--------------------------------')
  console.log('CareBridge AI Backend')
  console.log(`Server: http://localhost:${env.PORT}`)
  console.log(`Environment: ${env.NODE_ENV}`)
  console.log('--------------------------------')
})
