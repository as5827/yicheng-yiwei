import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { AiModule } from './modules/ai/ai.module'
import { CitiesModule } from './modules/cities/cities.module'
import { CulturesModule } from './modules/cultures/cultures.module'
import { UsersModule } from './modules/users/users.module'

@Module({
  imports: [CitiesModule, CulturesModule, AiModule, UsersModule],
  controllers: [AppController]
})
export class AppModule {}
