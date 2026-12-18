import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254)
}).partial().refine(data => Object.keys(data).length > 0, 'Provide at least one profile field.');

export const passwordSchema = z.object({
  currentPassword: z.string().min(1).max(72),
  newPassword: z.string().min(8).max(72)
});
