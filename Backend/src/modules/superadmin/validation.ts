import { z } from 'zod';

export const UpdateRolePermissionsSchema = z.object({
  params: z
    .object({ role: z.enum(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'EMPLOYEE', 'USER']) })
    .strict(),
  body: z.object({ role: z.string(), permissions: z.array(z.string().min(1)) }).strict(),
});

export const SavePlanSchema = z.object({
  body: z
    .object({
      id: z.string().optional(),
      code: z.string().optional(),
      name: z.string().min(2),
      description: z.string().optional().default(''),
      priceUsd: z.coerce.number().min(0),
      priceBdt: z.coerce.number().min(0),
      billingCycleDays: z.coerce.number().int().positive().default(30),
      isPopular: z.boolean().optional().default(false),
      features: z.array(z.string()).optional().default([]),
      limits: z.record(z.unknown()).optional().default({}),
      isActive: z.boolean().optional().default(true),
    })
    .strict(),
});

export const SettingsUpdateSchema = z.object({
  body: z.record(z.unknown()),
});
