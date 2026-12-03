import { Body, Controller, Delete, Get, Headers, Param, Post } from '@nestjs/common'
import { ApiHeader, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger'
import { IsString } from 'class-validator'
import { UsersService } from './users.service'

export class ArticleRefDto {
  @ApiProperty({ example: 'opera-ban' })
  @IsString()
  articleId: string
}

const GUEST_HEADER = {
  name: 'x-guest-id',
  required: false,
  description: '游客标识（前端本地生成）；真实项目换成登录态'
}

@ApiTags('users')
@Controller()
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Get('users/me')
  @ApiOperation({ summary: '当前用户（演示版恒为游客）' })
  @ApiHeader(GUEST_HEADER)
  me(@Headers('x-guest-id') guestId?: string) {
    return this.service.me(guestId || 'guest')
  }

  @Get('collections')
  @ApiOperation({ summary: '收藏列表' })
  @ApiHeader(GUEST_HEADER)
  collections(@Headers('x-guest-id') guestId?: string) {
    return this.service.collections(guestId || 'guest')
  }

  @Post('collections')
  @ApiOperation({ summary: '收藏一条内容' })
  @ApiHeader(GUEST_HEADER)
  add(@Body() dto: ArticleRefDto, @Headers('x-guest-id') guestId?: string) {
    return this.service.toggleCollection(guestId || 'guest', dto.articleId, true)
  }

  @Delete('collections/:articleId')
  @ApiOperation({ summary: '取消收藏' })
  @ApiHeader(GUEST_HEADER)
  remove(@Param('articleId') articleId: string, @Headers('x-guest-id') guestId?: string) {
    return this.service.toggleCollection(guestId || 'guest', articleId, false)
  }

  @Get('users/me/history')
  @ApiOperation({ summary: '浏览记录（最多 30 条）' })
  @ApiHeader(GUEST_HEADER)
  history(@Headers('x-guest-id') guestId?: string) {
    return this.service.history(guestId || 'guest')
  }

  @Post('users/me/history')
  @ApiOperation({ summary: '记录一次浏览' })
  @ApiHeader(GUEST_HEADER)
  record(@Body() dto: ArticleRefDto, @Headers('x-guest-id') guestId?: string) {
    return this.service.recordView(guestId || 'guest', dto.articleId)
  }

  @Delete('users/me/history')
  @ApiOperation({ summary: '清空浏览记录' })
  @ApiHeader(GUEST_HEADER)
  clear(@Headers('x-guest-id') guestId?: string) {
    return this.service.clearHistory(guestId || 'guest')
  }
}
