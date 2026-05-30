import { IsString, IsNumber, IsOptional, ValidateNested, IsEmail, Equals, Min, Length, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

class CustomerDto {
  @IsString()
  @Equals('DNI', { message: 'DocumentType must be DNI' })
  documentType: string;

  @IsString()
  @Length(8, 8, { message: 'DocumentNumber must be exactly 8 characters long' })
  documentNumber: string;

  @IsString()
  fullName: string;

  @IsNumber()
  @Min(18, { message: 'Customer must be at least 18 years old' })
  age: number;

  @IsEmail()
  email: string;
}

class ProductDto {
  @IsString()
  @Equals('VISA', { message: 'Product type must be VISA' })
  type: string;

  @IsString()
  @IsIn(['PEN', 'USD'], { message: 'Currency must be PEN or USD' })
  currency: string;
}

export class CardRequestDto {
  @ValidateNested()
  @Type(() => CustomerDto)
  customer: CustomerDto;

  @ValidateNested()
  @Type(() => ProductDto)
  product: ProductDto;

  @IsOptional()
  forceError?: boolean;
}