This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

### Private admin dashboard

The private dashboard lives at `/admin/login`. Configure Supabase with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` and in the Vercel project environment settings.

1. Create a Supabase project and run `supabase/migrations/202612090001_bababdo_admin.sql` in its SQL Editor.
2. Create the first owner account under **Supabase Dashboard → Authentication → Users → Add user** (do not enable public sign-up). Copy its UUID, then run in the SQL Editor: `insert into public.admin_users(user_id,email,display_name) values ('AUTH_USER_UUID','owner@example.com','BABABDO Owner');` Use the exact UUID and email from that Auth user.
3. To import the 6 existing categories and 24 products, set `SUPABASE_SECRET_KEY` in your local environment and run `npm run catalog:seed`. The secret key is used only by this local script; never expose it to browser code or commit it.
4. Add the two `NEXT_PUBLIC_SUPABASE_*` variables to Vercel and redeploy.

When Supabase is configured, public products/categories, submitted orders, stock checks, and shipping totals use database values. Orders are created by the `create_customer_order` transaction, which re-reads product prices and validates variants on the server. Before initial setup, the storefront continues to render its existing local catalog, and the admin login shows a setup notice.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
