import { Inter, Plus_Jakarta_Sans } from "next/font/google";

import StoreProvider from "@/redux/storeProvider";

import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import SignInForm from "@/components/SignInForm/SignInForm";
import ProductEnquiryForm from "@/components/ProductEnquiryForm/ProductEnquiryForm";

import "../../public/assets/css/main.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700", "800"],
  variable: "--font-display-family",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a5f",
};

export const metadata = {
  title: {
    default: "Ingredients Bank | Nutraceutical Ingredients Supplier",
    template: "%s | Ingredients Bank",
  },
  description:
    "Certified nutraceutical ingredients — botanical extracts, vitamins, amino acids and proteins — manufactured in India and distributed from the USA, UK, EU and UAE.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body>
        <StoreProvider>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <SignInForm />
          <ProductEnquiryForm />
        </StoreProvider>
      </body>
    </html>
  );
}
