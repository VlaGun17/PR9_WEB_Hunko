import { IsNumber, IsString } from 'class-validator';

export class CreateItemDto {
  @IsString()
  title: string;

  @IsNumber()
  price: number;
}
