export class KafkaException extends Error {

    constructor(
        message: string,
        public readonly topic?: string,
    ) {

        super(message);

        this.name = 'KafkaException';
    }
}