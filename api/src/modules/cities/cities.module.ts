import { Module } from '@nestjs/common'
import { CitiesController, LocationController } from './cities.controller'
import { CitiesService } from './cities.service'

@Module({
  controllers: [CitiesController, LocationController],
  providers: [CitiesService],
  exports: [CitiesService]
})
export class CitiesModule {}
