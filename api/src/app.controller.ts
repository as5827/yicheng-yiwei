import { Controller, Get } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'

const startedAt = Date.now()

@ApiTags('health')
@Controller()
export class AppController {
  @Get('health')
  @ApiOperation({ summary: '健康检查' })
  health() {
    return {
      status: 'ok',
      name: '一城一味 API',
      version: '0.2.0',
      uptime: Math.round((Date.now() - startedAt) / 1000),
      now: new Date().toISOString()
    }
  }
}
