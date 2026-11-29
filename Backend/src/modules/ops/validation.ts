import { z } from 'zod';

export const CheckoutSubscriptionSchema = z.object({
  body: z
    .object({
      planId: z.string().min(1),
      paymentProvider: z.enum(['bkash', 'nagad', 'card', 'paddle']),
      currency: z.enum(['BDT', 'USD']).default('BDT'),
    })
    .strict(),
});
