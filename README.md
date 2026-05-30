# IO Card Issuance Platform

Este proyecto implementa el proceso de emisión de tarjetas para los clientes de IO, un neobanco innovador en Perú.

La solución está construida utilizando una arquitectura orientada a eventos (Event-Driven Architecture) basada en NestJS, Apache Kafka y DynamoDB, diseñada para garantizar escalabilidad, resiliencia, observabilidad y alta disponibilidad.

---

# Arquitectura de Solución en AWS

## Objetivo

Permitir la emisión de tarjetas de forma desacoplada, resiliente y escalable mediante eventos asíncronos.

## Componentes Principales

### 1. API Gateway / Application Load Balancer

Punto de entrada principal para recibir solicitudes HTTP.

Responsabilidades:

* Exponer el endpoint `POST /cards/issue`
* Rate Limiting
* Autenticación y autorización
* Balanceo de carga
* Trazabilidad de solicitudes

---

### 2. Amazon ECS con AWS Fargate

La solución se despliega mediante contenedores administrados.

#### card-issuer

Responsable de:

* Recibir solicitudes HTTP
* Validar el payload
* Verificar la regla de unicidad
* Persistir el estado inicial
* Publicar eventos en Kafka

#### card-processor

Responsable de:

* Consumir eventos desde Kafka
* Ejecutar la lógica de emisión
* Generar número de tarjeta
* Generar CVV
* Actualizar el estado final
* Gestionar reintentos y DLQ

Beneficios:

* No requiere administrar servidores
* Escalado horizontal automático
* Alta disponibilidad
* Integración nativa con CloudWatch

---

### 3. Amazon MSK (Managed Streaming for Apache Kafka)

Broker de mensajería utilizado para desacoplar servicios.

Tópicos:

```text
io.card.requested.v1
io.cards.issued.v1
io.card.requested.v1.dlq
```

Beneficios:

* Event Driven Architecture
* Retención de eventos
* Reprocesamiento (Replay)
* Escalabilidad mediante particiones
* Múltiples consumidores independientes

---

### 4. Amazon DynamoDB

Base de datos NoSQL utilizada para almacenar solicitudes y estados de emisión.

Características:

* Baja latencia
* Alta disponibilidad
* Escalado automático
* Sin administración de infraestructura

#### Regla de Unicidad

Cada cliente puede solicitar una única tarjeta.

La unicidad se garantiza mediante escrituras condicionales:

```text
ConditionExpression:
attribute_not_exists(documentNumber)
```

Esto evita condiciones de carrera cuando múltiples solicitudes llegan simultáneamente.

Ejemplo:

```text
Request A -> Inserta
Request B -> Rechazada automáticamente
```

---

### 5. Amazon CloudWatch

Utilizado para monitoreo centralizado.

Se registran:

* Logs de aplicación
* Métricas personalizadas
* Alarmas operativas
* Eventos de error

Métricas relevantes:

```text
card_requests_total
card_issued_total
card_failed_total
dlq_messages_total
retry_attempts_total
```

---

### 6. AWS X-Ray / OpenTelemetry

Permite trazabilidad distribuida extremo a extremo.

Ejemplo:

```text
API Gateway
      |
Card Issuer
      |
Kafka
      |
Card Processor
      |
DynamoDB
```

Cada solicitud comparte un Trace ID único.

Beneficios:

* Diagnóstico de latencia
* Identificación de cuellos de botella
* Seguimiento completo de transacciones

---

### 7. Dead Letter Queue (DLQ)

La solución implementa un tópico específico para mensajes fallidos.

```text
io.card.requested.v1.dlq
```

Flujo:

```text
Intento 1
   |
Error
   |
Retry 1s

Intento 2
   |
Error
   |
Retry 2s

Intento 3
   |
Error
   |
Retry 4s

DLQ
```

Esto permite:

* Aislar mensajes problemáticos
* Evitar bloqueos de procesamiento
* Facilitar análisis posterior

Opcionalmente, los eventos críticos pueden enviarse a Amazon SQS para análisis manual.

---

# Seguridad

La arquitectura considera controles de seguridad alineados con entornos financieros.

## Autenticación y Autorización

* JWT Tokens
* API Gateway Authorizer
* IAM Roles por servicio

## Gestión de Secretos

AWS Secrets Manager para:

* Credenciales
* Claves API
* Configuración sensible

## Encriptación

### En tránsito

* HTTPS/TLS
* Comunicación segura entre componentes

### En reposo

* DynamoDB Encryption
* AWS KMS

## Principio de Menor Privilegio

Cada microservicio posee únicamente los permisos necesarios para operar.

---

# Alta Disponibilidad

La plataforma está diseñada para tolerar fallos.

## Multi-AZ

### ECS Fargate

* Tareas distribuidas en múltiples zonas de disponibilidad

### Amazon MSK

* Brokers distribuidos en múltiples AZ

### DynamoDB

* Servicio regional altamente disponible

Beneficios:

* Tolerancia a fallos
* Continuidad operativa
* Eliminación de puntos únicos de falla

---

# Arquitectura de Flujo

```text
Cliente
   |
POST /cards/issue
   |
API Gateway
   |
Card Issuer
   |
DynamoDB (PENDING)
   |
Kafka Topic
(io.card.requested.v1)
   |
Card Processor
   |
Generación Tarjeta
   |
DynamoDB (COMPLETED)
   |
Kafka Topic
(io.cards.issued.v1)
```

En caso de error:

```text
Card Processor
   |
Error
   |
Retry 1s
Retry 2s
Retry 4s
   |
DLQ
(io.card.requested.v1.dlq)
```

---

# Componentes Locales (Docker Compose)

Para desarrollo local se utilizan equivalentes a los servicios cloud:

| Componente AWS        | Desarrollo Local |
| --------------------- | ---------------- |
| Amazon MSK            | Kafka            |
| DynamoDB              | DynamoDB Local   |
| CloudWatch            | Prometheus       |
| CloudWatch Dashboards | Grafana          |

Servicios incluidos:

```text
kafka
kafka-init
kafka-ui

dynamodb
dynamodb-init

prometheus
grafana
```

---

# Requisitos Previos

* Node.js >= 20
* Docker
* Docker Compose
* NPM

---

# Instalación y Ejecución Local

## Instalar dependencias

```bash
npm install
```

## Levantar infraestructura

```bash
docker-compose up -d
```

Esperar algunos segundos hasta que Kafka y DynamoDB finalicen su inicialización.

## Ejecutar card-issuer

```bash
npm run start:dev card-issuer
```

## Ejecutar card-processor

```bash
npm run start:dev card-processor
```

---

# Pruebas del Flujo

## Solicitud Exitosa

```bash
curl -X POST http://localhost:3001/cards/issue \
-H "Content-Type: application/json" \
-d '{
  "customer": {
    "documentType": "DNI",
    "documentNumber": "12345678",
    "fullName": "Juan Perez",
    "age": 25,
    "email": "juan@example.com"
  },
  "product": {
    "type": "VISA",
    "currency": "PEN"
  }
}'
```

---

## Fallo Forzado

Agregar:

```json
{
  "forceError": true
}
```

Resultado esperado:

* Reintentos automáticos
* Backoff exponencial
* Envío a DLQ luego del último intento

---

## Validación de Unicidad

Enviar nuevamente una solicitud con el mismo:

```text
documentNumber
```

Resultado esperado:

```text
Customer already has a card request
```

---

# Observabilidad

## Kafka UI

```text
http://localhost:8080
```

## Grafana

```text
http://localhost:3000
```

Usuario:

```text
admin
```

Contraseña:

```text
admin
```

---

# Consideraciones de Escalabilidad

La arquitectura permite:

* Escalar productores independientemente de consumidores
* Procesar miles de solicitudes concurrentes
* Incorporar nuevos consumidores sin afectar el flujo existente
* Reprocesar eventos históricos mediante Kafka Replay
* Mantener desacoplamiento entre dominios de negocio

Esta estrategia sigue principios de sistemas distribuidos modernos y se encuentra alineada con arquitecturas utilizadas en fintechs y neobancos para cargas transaccionales de alta disponibilidad.
