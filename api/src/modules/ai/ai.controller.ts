import { Body, Controller, Headers, Post } from '@nestjs/common'
import { ApiHeader, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger'
import { IsInt, IsOptional, IsString, MaxLength, MinLength } from 'class-validator'
import { AiService } from './ai.service'

export class ChatDto {
  @ApiPropertyOptional({ description: '已有会话 id，新会话可不传' })
  @IsOptional()
  @IsString()
  conversationId?: string

  @ApiProperty({ example: '豫剧二八板是什么？', minLength: 1, maxLength: 200 })
  @IsString()
  @MinLength(1, { message: '问题不能为空' })
  @MaxLength(200, { message: '问题太长了，尽量控制在 200 字以内' })
  question: string

  @ApiPropertyOptional({ description: '当前浏览城市，决定检索范围', example: 1 })
  @IsOptional()
  @IsInt()
  cityId?: number
}

@ApiTags('ai')
@Controller('ai')
export class AiController {
  constructor(private readonly service: AiService) {}

  @Post('chat')
  @ApiOperation({ summary: '提问。返回答案、来源与降级状态（ok / low / offscope）' })
  @ApiHeader({ name: 'x-guest-id', required: false, description: '游客标识，用于限流与历史记录' })
  chat(@Body() dto: ChatDto, @Headers('x-guest-id') guestId?: string) {
    return this.service.chat({
      guestId: guestId || 'guest',
      question: dto.question,
      cityId: dto.cityId ?? null,
      conversationId: dto.conversationId
    })
  }
}
