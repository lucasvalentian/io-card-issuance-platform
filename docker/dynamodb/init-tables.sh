#!/bin/bash

echo "⏳ Waiting for DynamoDB to be ready..."
sleep 5

echo "📊 Creating DynamoDB tables..."

# Create card_requests table
aws dynamodb create-table \
  --table-name card_requests \
  --attribute-definitions \
    AttributeName=requestId,AttributeType=S \
    AttributeName=documentNumber,AttributeType=S \
  --key-schema \
    AttributeName=requestId,KeyType=HASH \
  --global-secondary-indexes \
    "[
        {
            \"IndexName\": \"documentNumber-index\",
            \"KeySchema\": [{\"AttributeName\":\"documentNumber\",\"KeyType\":\"HASH\"}],
            \"Projection\": {\"ProjectionType\":\"ALL\"}
        }
    ]" \
  --billing-mode PAY_PER_REQUEST \
  --endpoint-url http://dynamodb:8000 \
  --region us-east-1 2>/dev/null || true

echo "✅ Tables created or already exist"
