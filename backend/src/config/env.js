
import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535)
    .default(5000),

  NODE_ENV: z.enum([
    'development',
    'production',
    'test'
  ]).default('development'),

  FRONTEND_URL: z.string().url()
    .default('http://localhost:5173'),

  ML_SERVICE_URL: z.string().url()
    .default('http://127.0.0.1:8000')
})

export const env = envSchema.parse(process.env)
