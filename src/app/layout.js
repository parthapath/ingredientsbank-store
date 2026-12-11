import localFont from "next/font/local";

import StoreProvider from "@/redux/storeProvider";

import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import SignInForm from "@/components/SignInForm/SignInForm";
import ProductEnquiryForm from "@/components/ProductEnquiryForm/ProductEnquiryForm";

import "../../public/assets/css/main.css";

/*
 * Fonts are bundled in ./fonts rather than fetched with next/font/google:
 * Google's font API can answer build servers (AWS Amplify) in a form that
 * Next 14.1 fails to read, which breaks the build. These are Google's own
 * Latin files for both fonts (variable weight), under the SIL Open Font
 * License, which allows bundling them.
 */
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
});

const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  weight: "200 800",
  display: "swap",
  variable: "--font-display-family",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f3fb1", // the brand's main colour (--brand-900)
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
