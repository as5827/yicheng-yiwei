import { Controller, Get, Param, Query } from '@nestjs/common'
import { ApiOperation, ApiPropertyOptional, ApiTags } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator'
import { CulturesService } from './cultures.service'

export class ListCulturesDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number

  @ApiPropertyOptional({ default: 20, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize?: number

  @ApiPropertyOptional({ description: '当前浏览城市；不传表示不按城市过滤' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  cityId?: number

  @ApiPropertyOptional({ description: '分类 id，如 gudu / xiqu' })
  @IsOptional()
  @IsString()
  categoryId?: string

  @ApiPropertyOptional({ description: '标题/摘要/标签内的关键词' })
  @IsOptional()
  @IsString()
  keyword?: string
}

export class OverviewDto {
  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt()
  cityId: number
}

@ApiTags('cultures')
@Controller()
export class CulturesController {
  constructor(private readonly service: CulturesService) {}

  @Get('categories')
  @ApiOperation({ summary: '文化分类' })
  categories() {
    return this.service.categories()
  }

  @Get('cultures')
  @ApiOperation({ summary: '文化列表，按城市 + 分类筛选，分页' })
  list(@Query() q: ListCulturesDto) {
    return this.service.list(q)
  }

  @Get('cultures/:id')
  @ApiOperation({ summary: '文化详情' })
  detail(@Param('id') id: string) {
    return this.service.detail(id)
  }

  @Get('overview')
  @ApiOperation({ summary: '首页统计（当前城市可见内容量）' })
  overview(@Query() q: OverviewDto) {
    return this.service.overview(q.cityId)
  }
}
