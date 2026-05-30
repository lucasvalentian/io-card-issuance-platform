import { Controller, Post, Body } from '@nestjs/common';
import { CreateCardUseCase } from '../../application/use-cases/create-card.usecase';
import { CardRequestDto } from '../dto/card-request.dto';

@Controller('cards')
export class CardController {
  constructor(
    private readonly useCase: CreateCardUseCase,
  ) {}

  @Post('issue')
  async create(@Body() body: CardRequestDto) {
    const result = await this.useCase.execute(body);
    return result;
  }
}