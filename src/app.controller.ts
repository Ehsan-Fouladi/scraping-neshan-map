import { Controller, Get, Query } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiQuery } from '@nestjs/swagger';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Get('fiter/location')
  // @ApiConsumes("application/x-www-form-urlencoded")
  // @ApiQuery({ name: 'location', required: true, description: 'جستجو بر اساس دیتا موجود', enum: getLocationName })
  @ApiQuery({ name: 'location', required: true, description: 'جستجو بر اساس موقعیت مکانی' })
  async getLocation(@Query("location") location: string) {
    return this.appService.getLocation(location);
  }
}