import { ApiProperty } from "@nestjs/swagger";

export enum getLocationName {
    "رستوران" = "رستوران",
    "فست‌ فود" = "فست‌ فود",
    "آبمیوه و بستنی" = "آبمیوه و بستنی",
    "گلبهار" = "گلبهار"
}

export interface PlaceData {
    title: string;
    score: string;
    vote: string;
    address: string;
    phoneNumber?: string;
}

export class MapDto {
    @ApiProperty({ description: 'انتخاب براساس نیاز', enum: ["رستوران", "فست‌ فود", "آبمیوه و بستنی", "گلبهار"] })
    search: string
}