
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'

import { env } from './config/env.js'
import healthRoutes from './routes/health.routes.js'

const app = express()

app.use(helmet())

app.use(cors({
  origin: env.FRONTEND_URL,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json({
  limit: '1mb'
}))

app.get('/', (req, res) => {
  res.json({
    application: 'CareBridge AI',
    version: '0.1.0',
    message: 'Backend is running'
  })
})

app.use('/api/v1/health', healthRoutes)

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  })
})

app.use((err, req, res, next) => {
  console.error('Request failed:', err.name)

  const status = err.status === 400 ? 400 : 500

  res.status(status).json({
    success: false,
    message: status === 400
      ? 'Invalid request'
      : 'Internal server error'
  })
})

export default app
