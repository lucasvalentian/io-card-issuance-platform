export default () => ({
  app: {
    port: process.env.APP_PORT,
  },

  kafka: {
    broker: process.env.KAFKA_BROKER,
  },

  dynamodb: {
    endpoint: process.env.DYNAMODB_ENDPOINT,
    region: process.env.AWS_REGION,
  },
});