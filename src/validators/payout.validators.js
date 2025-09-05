import { z } from 'zod';

export const payoutRequestSchema = z.object({
  minThresholdWOOD: z.number().int().positive(),
});

export const payoutBatchSchema = z.object({
  users: z.array(
    z.object({
      userId: z.string().regex(/^[0-9a-fA-F]{24}$/),
      amount: z.number().positive(),
    })
  ),
});

export const bankInfoSchema = z.object({
  accountNumber: z.string(),
  routingNumber: z.string(),
});
