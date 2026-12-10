import { z } from "zod";

const colorSchema = z.object({ name: z.string().trim().min(1).max(40), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/), image: z.string().max(1000).optional(), images: z.array(z.string().max(1000)).max(20).optional(), productName: z.string().max(120).optional(), description: z.string().max(1000).optional() });
export const productUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120), nameEn: z.string().max(120).optional(), categoryId: z.string().max(80).nullable().optional(),
  price: z.number().nonnegative().max(1_000_000), oldPrice: z.number().positive().max(1_000_000).nullable().optional(), rating: z.string().max(10).optional(), discount: z.string().max(20).optional(),
  description: z.string().max(4000), image: z.string().min(1).max(1000), images: z.array(z.string().max(1000)).max(30),
  sizes: z.array(z.string().max(24)).max(30), colors: z.array(colorSchema).max(30), collections: z.array(z.string().max(60)).max(30),
  stock: z.number().int().nonnegative().nullable(), isActive: z.boolean(),
});

export const categorySchema = z.object({ id: z.string().trim().min(2).max(80).regex(/^[a-z0-9][a-z0-9-]*$/), nameAr: z.string().trim().min(2).max(80), nameEn: z.string().max(80), image: z.string().max(1000), isActive: z.boolean(), sortOrder: z.number().int().min(0).max(10000) });
