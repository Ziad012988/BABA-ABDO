import type { Metadata } from "next";
import "./globals.css";
import StoreHeader from "../components/store-header";
import StoreFooter from "../components/store-footer";
import CartDrawer from "../components/cart-drawer";
import { StoreProvider } from "../components/store-provider";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title:"بابا عبدو | BABA-ABDO",
  description:
    "اكتشف مجموعة BABABDO من ملابس الرجال. اختار إطلالتك، مقاسك، وأضفها للسلة بسهولة.",
  applicationName: "BABABDO",
  openGraph: {
    title: "بابا عبدو | BABA-ABDO",
    description: "ملابس رجالي بأسلوب BABABDO.",
    locale: "ar_EG",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className="scroll-smooth">
      <body className="m-0 bg-[#f7f7f6] font-[IBM_Plex_Sans_Arabic,Arial,Tahoma,sans-serif] text-sm text-[#171717] antialiased">
        <StoreProvider>
          <Toaster position="top-center" toastOptions={{ duration: 2500 }} />
          <StoreHeader />
          {children}
          <StoreFooter />
          <CartDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
