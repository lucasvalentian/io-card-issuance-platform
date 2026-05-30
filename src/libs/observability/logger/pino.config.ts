
export const pinoConfig = {

    pinoHttp: {

        level: process.env.NODE_ENV === 'prod'
            ? 'info'
            : 'debug',

        transport:
            process.env.NODE_ENV !== 'prod'
                ? {
                    target: 'pino-pretty',

                    options: {
                        colorize: true,
                        singleLine: true,
                        translateTime: 'SYS:standard',
                    },
                }
                : undefined,

        autoLogging: true,

        redact: [
            'req.headers.authorization',
        ],

    },

};