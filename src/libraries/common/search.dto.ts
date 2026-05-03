import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNumber, IsOptional } from "class-validator";

export class PaginateDto {
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @ApiProperty({
        example: 10,
        description: 'Limit per page',
    })
    limit: number;


    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @ApiProperty({
        example: 1,
        description: 'Page number',
    })
    page: number;


    @IsOptional()
    @ApiProperty({
        example:'',
        description: 'Search term',
    })
    search: string;

    @IsOptional()
    @ApiProperty({
        example: '',
        description: 'Notification status',
    })
    status: string;

    @IsOptional()
    @ApiProperty({
        example: '',
        description: 'User role',
    })
    role: string;
}
