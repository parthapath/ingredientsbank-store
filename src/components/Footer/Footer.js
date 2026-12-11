import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FiMail, FiPhone } from "react-icons/fi";
import { LuMapPin } from "react-icons/lu";

import styles from "./Footer.module.css";

import NewsLetterForm from "../NewsletterForm/NewsletterForm";
import ScrollToTop from "./ScrollToTop/ScrollToTop";

/*
 * One row on wide screens: brand | About | Help | Contact | Certifications |
 * Newsletter, separated by thin vertical rules, over a legal bar.
 *
 * The footer is wider than the page's container (.Wrap, up to 1920px) so
 * its six columns get room on large screens. Vertical padding sits on the
 * .Main and .Legal wrappers.
 */

// Two per row, wordmarks (wide) on opposite corners
const CERTIFICATES = [
  { src: "/assets/imgs/certificates/fssc-22000.png", alt: "FSSC 22000", w: 156, h: 29, wide: true },
  { src: "/assets/imgs/certificates/gmp-quality.png", alt: "GMP Quality", w: 42, h: 42 },
  { src: "/assets/imgs/certificates/usda-organic.png", alt: "USDA Organic", w: 46, h: 46 },
  { src: "/assets/imgs/certificates/halal.png", alt: "Halal India", w: 42, h: 42 },
  { src: "/assets/imgs/certificates/kosher.png", alt: "Kosher", w: 46, h: 46 },
  { src: "/assets/imgs/certificates/fda.png", alt: "FDA", w: 72, h: 35, wide: true },
];

const Footer = () => {
  return (
    <footer className={styles.Footer}>
      <div className={styles.Main}>
        <div className={[styles.Wrap, styles.Grid].join(" ")}>
          <div className={styles.Brand}>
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
          </div>

          <nav className={styles.Col} aria-label="About">
            <h4>About</h4>
            <ul className={styles.Links}>
              <li>
                <Link href="/#about">About us</Link>
              </li>
              <li>
                <Link href="/#quality">Quality assurance</Link>
              </li>
              <li>
                <Link href="/products?categories=">All ingredients</Link>
              </li>
              <li>
                <Link href="/products?categories=Herbal%20Extracts">Herbal extracts</Link>
              </li>
              <li>
                <Link href="/products?categories=Vitamins%20%26%20Minerals">
                  Vitamins &amp; minerals
                </Link>
              </li>
            </ul>
          </nav>

          <nav className={styles.Col} aria-label="Help">
            <h4>Help</h4>
            <ul className={styles.Links}>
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

          <div className={styles.Col}>
            <h4>Contact</h4>
            <dl className={styles.Contact}>
              <div>
                <dt>
                  <FiPhone aria-hidden="true" />
                  Phone
                </dt>
                <dd>
                  <a href="tel:+971553599144">+971 55 359 9144</a>
                </dd>
                <dd>
                  <a href="tel:+18623675128">+1 862 367 5128</a>
                </dd>
              </div>
              <div>
                <dt>
                  <FiMail aria-hidden="true" />
                  Email
                </dt>
                <dd>
                  <a href="mailto:support@ingredientsbank.com">
                    support@ingredientsbank.com
                  </a>
                </dd>
              </div>
              <div>
                <dt>
                  <LuMapPin aria-hidden="true" />
                  Locations
                </dt>
                <dd>USA &middot; UK &middot; EU &middot; UAE &middot; India</dd>
              </div>
            </dl>
          </div>

          <div className={styles.Col}>
            <h4>Certifications</h4>
            <ul className={styles.Certificates}>
              {CERTIFICATES.map((c) => (
                <li key={c.alt} className={c.wide ? styles.Wide : undefined}>
                  <Image src={c.src} width={c.w} height={c.h} alt={c.alt} loading="lazy" />
                </li>
              ))}
            </ul>
          </div>

          <div className={[styles.Col, styles.NewsLetter].join(" ")}>
            <h4>Newsletter</h4>
            <p>New ingredients, price movements and regulatory updates, straight to your inbox.</p>
            <NewsLetterForm />
          </div>
        </div>
      </div>

      <div className={styles.Legal}>
        <div className={[styles.Wrap, styles.LegalInner].join(" ")}>
          <p>
            &copy; {new Date().getFullYear()} Ingredients Bank&trade;. All rights
            reserved. A Novel Nutrients brand.
          </p>
          <div className={styles.LegalRight}>
            <ul>
              <li>
                <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
              </li>
              <li>
                <Link href="/privacy-policy">Privacy Policy</Link>
              </li>
            </ul>
            <ScrollToTop />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
