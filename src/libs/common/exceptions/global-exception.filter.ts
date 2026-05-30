import {

    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,

} from '@nestjs/common';

import {
    Request,
    Response,
} from 'express';

import {
    BusinessException,
} from './business.exception';

@Catch()
export class GlobalExceptionFilter
    implements ExceptionFilter {

    catch(
        exception: unknown,
        host: ArgumentsHost,
    ) {

        const context =
            host.switchToHttp();

        const response =
            context.getResponse<Response>();

        const request =
            context.getRequest<Request>();

        let status =
            HttpStatus.INTERNAL_SERVER_ERROR;

        let message =
            'Internal server error';

        let code =
            'INTERNAL_ERROR';

        if (
            exception instanceof BusinessException
        ) {

            status = HttpStatus.BAD_REQUEST;

            message = exception.message;

            code = exception.code;
        }

        else if (
            exception instanceof HttpException
        ) {

            status = exception.getStatus();

            message =
                exception.message;
        }

        response.status(status).json({

            success: false,

            timestamp:
                new Date().toISOString(),

            path: request.url,

            method: request.method,

            error: {

                code,

                message,
            },

        });
    }
}