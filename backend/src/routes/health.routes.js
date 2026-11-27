
import { Router } from 'express'
import { checkMLService } from '../services/ml.service.js'

const router = Router()

router.get('/', async (req, res) => {
  const mlService = await checkMLService()

  res.json({
    success: true,
    application: 'CareBridge AI',
    backend: 'online',
    mlService,
    timestamp: new Date().toISOString()
  })
})

export default router
