import { generateApi } from 'swagger-typescript-api'
import path from 'node:path'

await generateApi({
  input: path.resolve('../utilities-backend/docs/swagger/swagger.json'),
  output: path.resolve('src/shared/api'),
  fileName: 'generated.ts',
  httpClientType: 'axios',
})
