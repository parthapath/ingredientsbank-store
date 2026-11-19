import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FiPhone, FiMail, FiArrowUpRight } from "react-icons/fi";
import { LuMapPin } from "react-icons/lu";

import styles from "./Footer.module.css";

import NewsLetterForm from "../NewsletterForm/NewsletterForm";
import ScrollToTop from "./ScrollToTop/ScrollToTop";

const CERTIFICATES = [
  { src: "/assets/imgs/certificates/fssc-22000.png", alt: "FSSC 22000", w: 156, h: 29 },
  { src: "/assets/imgs/certificates/kosher.png", alt: "Kosher", w: 46, h: 46 },
  { src: "/assets/imgs/certificates/halal.png", alt: "Halal India", w: 42, h: 42 },
  { src: "/assets/imgs/certificates/gmp-quality.png", alt: "GMP Quality", w: 42, h: 42 },
  { src: "/assets/imgs/certificates/fda.png", alt: "FDA", w: 72, h: 35 },
  { src: "/assets/imgs/certificates/usda-organic.png", alt: "USDA Organic", w: 46, h: 46 },
];

const Footer = () => {
  return (
    <footer className={styles.Footer}>
      <div className={styles.Top}>
        <div className={["container", styles.Grid].join(" ")}>
          <div className={styles.About}>
            <Link href="/" className={styles.Logo}>
              <Image
                src="/assets/imgs/logo.svg"
                width={234}
                height={49}
                alt="Ingredients Bank"
                loading="lazy"
              />
            </Link>
            <p>
              Nutraceutical ingredients manufactured in India under FSSC 22000
              and distributed worldwide through our centres in the USA, UK, EU
              and UAE.
            </p>
            <ul className={styles.Certificates}>
              {CERTIFICATES.map((c) => (
                <li key={c.alt}>
                  <Image
                    src={c.src}
                    width={c.w}
                    height={c.h}
                    alt={c.alt}
                    loading="lazy"
                  />
                </li>
              ))}
            </ul>
          </div>

          <nav className={styles.Menu} aria-label="Catalogue">
            <h4>Catalogue</h4>
            <ul>
              <li>
                <Link href="/products?categories=">All ingredients</Link>
              </li>
              <li>
                <Link href="/products?categories=Herbal%20Extracts">
                  Herbal extracts
                </Link>
              </li>
              <li>
                <Link href="/products?categories=Vitamins%20%26%20Minerals">
                  Vitamins &amp; minerals
                </Link>
              </li>
              <li>
                <Link href="/#quality">Quality &amp; compliance</Link>
              </li>
            </ul>
          </nav>

          <nav className={styles.Menu} aria-label="Support">
            <h4>Support</h4>
            <ul>
              <li>
                <Link href="/contact-us">Contact us</Link>
              </li>
              <li>
                <Link href="/shipping-and-returns">Shipping &amp; returns</Link>
              </li>
              <li>
                <Link href="/faq">FAQs</Link>
              </li>
              <li>
                <Link href="/orders">Track an order</Link>
              </li>
            </ul>
          </nav>

          <div className={styles.Contact}>
            <h4>Get in touch</h4>
            <ul>
              <li>
                <a href="tel:+971553599144">
                  <FiPhone aria-hidden="true" />
                  +971 55 359 9144
                </a>
              </li>
              <li>
                <a href="tel:+18623675128">
                  <FiPhone aria-hidden="true" />
                  +1 862 367 5128
                </a>
              </li>
              <li>
                <a href="mailto:support@ingredientsbank.com">
                  <FiMail aria-hidden="true" />
                  support@ingredientsbank.com
                </a>
              </li>
              <li className={styles.Regions}>
                <LuMapPin aria-hidden="true" />
                <span>USA &middot; UK &middot; EU &middot; UAE &middot; India</span>
              </li>
            </ul>
          </div>

          <div className={styles.NewsLetter}>
            <h4>Ingredient updates</h4>
            <p>
              New actives, price movements and regulatory notes — once a month,
              no noise.
            </p>
            <NewsLetterForm />
          </div>
        </div>
      </div>

      <div className={styles.Terms}>
        <div className={["container", styles.TermsInner].join(" ")}>
          <ul>
            <li>
              &copy; {new Date().getFullYear()} Ingredients Bank&trade;. All
              rights reserved.
            </li>
            <li>
              <Link href="/terms-and-conditions">Terms and conditions</Link>
            </li>
            <li>
              <Link href="/privacy-policy">Privacy policy</Link>
            </li>
          </ul>
          <div className={styles.TermsRight}>
            <span className={styles.Trademark}>
              A Novel Nutrients brand <FiArrowUpRight aria-hidden="true" />
            </span>
            <ScrollToTop />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
