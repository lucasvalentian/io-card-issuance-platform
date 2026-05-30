import { z } from 'zod';

export const CardRequestedSchema = z.object({
  id: z.union([z.string(), z.number()]),
  specversion: z.literal('1.0'),
  source: z.string(),
  type: z.string(),
  time: z.string(),

  data: z.object({
    requestId: z.string(),

    customer: z.object({
      documentType: z.enum(['DNI', 'CE', 'PASSPORT']),
      documentNumber: z.string(),
      fullName: z.string(),
      age: z.number(),
      email: z.string().email(),
    }),

    product: z.object({
      type: z.enum(['VISA', 'MASTERCARD']),
      currency: z.enum(['PEN', 'USD']),
    }),

    status: z.enum(['PENDING', 'APPROVED', 'REJECTED']),
    retryCount: z.number(),
    forceError: z.boolean(),
  }),
});