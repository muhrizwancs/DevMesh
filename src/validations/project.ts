import { z } from 'zod';

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Project name must be at least 2 characters.')
    .max(80, 'Project name must be under 80 characters.'),
  description: z
    .string()
    .trim()
    .max(400, 'Description must be under 400 characters.'),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;
