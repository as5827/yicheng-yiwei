import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common'
import { ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger'
import { IsIn, IsNumber } from 'class-validator'
import { CitiesService } from './cities.service'

export class ResolveCityDto {
  @ApiProperty({ example: 34.7466 })
  @IsNumber()
  latitude: number

  @ApiProperty({ example: 113.6253 })
  @IsNumber()
  longitude: number

  @ApiProperty({ example: 'gcj02', enum: ['gcj02', 'wgs84'] })
  @IsIn(['gcj02', 'wgs84'])
  coordType: 'gcj02' | 'wgs84'
}

@ApiTags('cities')
@Controller('cities')
export class CitiesController {
  constructor(private readonly service: CitiesService) {}

  @Get()
  @ApiOperation({ summary: '城市列表（只返回 enabled）' })
  list() {
    return this.service.list()
  }

  @Get(':id')
  @ApiOperation({ summary: '城市详情' })
  detail(@Param('id', ParseIntPipe) id: number) {
    return this.service.detail(id)
  }

  @Get(':id/spots')
  @ApiOperation({ summary: '城市下的景点与路线' })
  spots(@Param('id', ParseIntPipe) id: number) {
    return this.service.spots(id)
  }
}

@ApiTags('cities')
@Controller('location')
export class LocationController {
  constructor(private readonly service: CitiesService) {}

  @Post('resolve-city')
  @ApiOperation({ summary: '坐标解析为城市；省外返回 resolved=false' })
  resolve(@Body() dto: ResolveCityDto) {
    return this.service.resolveCity(dto.latitude, dto.longitude)
  }
}
