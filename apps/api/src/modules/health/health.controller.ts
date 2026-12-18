import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { HEALTH_ROUTE } from '../../routes';
@ApiTags('Health')
@Controller(HEALTH_ROUTE)
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Kiểm tra tiến trình API, không kiểm tra các dịch vụ phụ thuộc' })
  @ApiOkResponse({ schema: { example: { status: 'ok', service: 'music-api' } } })
  check() {
    return { status: 'ok', service: 'music-api' };
  }
}
