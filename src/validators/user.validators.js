import { z } from 'zod';

export const playlistSchema = z.object({
  title: z.string().min(1),
  tracks: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/)).optional(),
});

export const profileUpdateSchema = z.object({
  displayName: z.string().optional(),
  email: z.string().email().optional(),
});

export const streamStartSchema = z.object({
  songId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  nodeId: z.string().optional(),
});

export const streamStopSchema = z.object({
  streamId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  duration: z.number().optional(),
});
