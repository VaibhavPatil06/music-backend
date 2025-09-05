import { z } from 'zod';

const splitSchema = z.object({
  beneficiary: z.string().regex(/^[0-9a-fA-F]{24}$/),
  percentage: z.number().min(0).max(100),
});

export const createSongSchema = z
  .object({
    title: z.string().min(1).max(200),
    splits: z.array(splitSchema).optional(),
  })
  .refine((data) => {
    if (!data.splits || data.splits.length === 0) return true;
    const total = data.splits.reduce((s, it) => s + it.percentage, 0);
    return Math.round(total) === 100;
  }, { message: 'Splits must sum to 100' });

export const uploadMetadataSchema = z.object({
  nodeHint: z.string().optional(),
  priceMode: z.enum(['free', 'stream', 'purchase']).optional(),
  streamPrice: z.number().int().min(0).optional(),
});
