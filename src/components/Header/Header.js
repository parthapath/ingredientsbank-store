"use client";
import React, { useRef, useState, useEffect, Suspense } from "react";
import { useDispatch } from "react-redux";
import Link from "next/link";
import Image from "next/image";
import Cookies from "js-cookie";
import axios from "../../axios";
import { jwtDecode } from "jwt-decode";
import { AnimatePresence, motion } from "framer-motion";
import { FiChevronDown, FiX, FiMenu } from "react-icons/fi";
import { LuUser, LuShieldCheck } from "react-icons/lu";

import { openSignInModal } from "@/redux/features/SignIn/SignInSlice";

import useOutsideClick from "@/utils/OutsideClick.util";
import { useAuth } from "@/hooks/useAuth";
import { refreshAccessToken } from "@/services/authSevice";

import styles from "./Header.module.css";

import SearchBox from "../SearchBox/SearchBox";
import RegionSelector from "../RegionSelector/RegionSelector";

const HELP_LINKS = [
  { href: "/contact-us", label: "Contact us", desc: "Talk to our sourcing team" },
  {
    href: "/shipping-and-returns",
    label: "Shipping & returns",
    desc: "Lead times, incoterms, claims",
  },
  { href: "/faq", label: "FAQs", desc: "Ordering, documents, samples" },
];

const ACCOUNT_LINKS = [
  { href: "/account", label: "My profile" },
  { href: "/orders", label: "My orders" },
  { href: "/requests", label: "My requests" },
  { href: "/addressess", label: "My addresses" },
];

const dropdownMotion = {
  initial: { opacity: 0, y: -8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
};

const Header = () => {
  const [openMenu, setOpenMenu] = useState(null); // "ingredients" | "applications" | "help" | "account"
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [name, setName] = useState("");
  const [categories, setCategories] = useState([]);
  const [applications, setApplications] = useState([]);

  const dispatch = useDispatch();
  const isAuthenticated = useAuth();

  const navRef = useRef(null);
  const accountRef = useRef(null);
  const intervalRef = useRef(null);

  useOutsideClick(navRef, () =>
    setOpenMenu((m) => (m === "account" ? m : null))
  );
  useOutsideClick(accountRef, () =>
    setOpenMenu((m) => (m === "account" ? null : m))
  );

  /* Condense the header once the page scrolls */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Lock body scroll while the mobile drawer is open */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setName(localStorage.getItem("name") || "");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      axios.get("/categories").catch(() => null),
      axios.get("/applications").catch(() => null),
    ]).then(([cat, app]) => {
      if (cancelled) return;
      if (cat?.data) setCategories(cat.data);
      if (app?.data) setApplications(app.data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) return;

    const jwtToken = jwtDecode(token);
    const expiresIn = jwtToken.exp - Math.floor(Date.now() / 1000);

    intervalRef.current = setInterval(() => {
      refreshAccessToken();
    }, (expiresIn - 60) * 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleLogout = () => {
    axios.post("/users/logout").then(() => {
      Cookies.remove("token");
      localStorage.removeItem("name");
      window.location.reload();
    });
  };

  const toggle = (key) => setOpenMenu((m) => (m === key ? null : key));
  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  const firstName = name ? name.split(" ")[0] : "Account";

  return (
    <>
      <header
        className={[styles.Header, scrolled ? styles.Scrolled : ""].join(" ")}
      >
        {/* ---------- Utility bar ---------- */}
        <div className={styles.TopBar}>
          <div className={["container", styles.TopBarInner].join(" ")}>
            <p className={styles.Assurance}>
              <LuShieldCheck aria-hidden="true" />
              <span>
                FSSC 22000 &middot; Kosher &middot; Halal &middot; GMP &middot;
                USDA Organic certified manufacturing
              </span>
            </p>
            <div className={styles.TopBarRight}>
              <Suspense>
                <RegionSelector />
              </Suspense>

              <span className={styles.TopDivider} aria-hidden="true" />

              {!isAuthenticated ? (
                <div className={styles.AuthActions}>
                  <button
                    type="button"
                    className={styles.SignIn}
                    onClick={() => dispatch(openSignInModal(true))}
                  >
                    <LuUser aria-hidden="true" />
                    Sign in
                  </button>
                  <Link href="/sign-up" className={styles.SignUp}>
                    Create account
                  </Link>
                </div>
              ) : (
                <div className={styles.AccountWrap} ref={accountRef}>
                  <button
                    type="button"
                    className={[
                      styles.SignIn,
                      openMenu === "account" ? styles.SignInOpen : "",
                    ].join(" ")}
                    onClick={() => toggle("account")}
                    aria-expanded={openMenu === "account"}
                  >
                    <span className={styles.Avatar}>
                      {firstName.charAt(0).toUpperCase()}
                    </span>
                    <span className={styles.AccountName}>{firstName}</span>
                    <FiChevronDown />
                  </button>

                  <AnimatePresence>
                    {openMenu === "account" && (
                      <motion.div
                        className={[styles.Dropdown, styles.DropdownRight].join(
                          " "
                        )}
                        {...dropdownMotion}
                      >
                        <ul className={styles.DropdownPlain}>
                          {ACCOUNT_LINKS.map((l) => (
                            <li key={l.href}>
                              <Link href={l.href} onClick={closeAll}>
                                {l.label}
                              </Link>
                            </li>
                          ))}
                          <li>
                            <button type="button" onClick={handleLogout}>
                              Sign out
                            </button>
                          </li>
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ---------- Main bar ---------- */}
        <div className={styles.NavBar}>
          <div className={["container", styles.NavInner].join(" ")}>
            <button
              type="button"
              className={styles.Burger}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <FiMenu />
            </button>

            <Link href="/" className={styles.Logo} onClick={closeAll}>
              <Image
                src="/assets/imgs/logo-navy.svg"
                width={337}
                height={70}
                alt="Ingredients Bank"
                priority
              />
            </Link>

            <nav className={styles.Nav} ref={navRef} aria-label="Primary">
              <div className={styles.NavItem}>
                <button
                  type="button"
                  className={[
                    styles.NavLink,
                    openMenu === "ingredients" ? styles.NavLinkOpen : "",
                  ].join(" ")}
                  onClick={() => toggle("ingredients")}
                  aria-expanded={openMenu === "ingredients"}
                >
                  Ingredients <FiChevronDown />
                </button>

                <AnimatePresence>
                  {openMenu === "ingredients" && (
                    <motion.div className={styles.Mega} {...dropdownMotion}>
                      <div className={styles.MegaGrid}>
                        <div className={styles.MegaCol}>
                          <span className={styles.MegaLabel}>
                            Browse by category
                          </span>
                          <ul className={styles.MegaList}>
                            {categories.slice(0, 10).map((c) => (
                              <li key={c.id}>
                                <Link
                                  href={`/products?categories=${encodeURIComponent(
                                    c.name
                                  )}`}
                                  onClick={closeAll}
                                >
                                  {c.name}
                                </Link>
                              </li>
                            ))}
                            {!categories.length && (
                              <li>
                                <Link href="/products" onClick={closeAll}>
                                  All ingredients
                                </Link>
                              </li>
                            )}
                          </ul>
                        </div>

                        <div className={styles.MegaAside}>
                          <span className={styles.MegaLabel}>
                            Full catalogue
                          </span>
                          <p>
                            Standardised extracts, actives and excipients with
                            complete documentation — TDS, COA, MSDS and allergen
                            statements on every batch.
                          </p>
                          <Link
                            href="/products?categories="
                            className="btn btn-accent btn-sm"
                            onClick={closeAll}
                          >
                            View all ingredients
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className={styles.NavItem}>
                <button
                  type="button"
                  className={[
                    styles.NavLink,
                    openMenu === "applications" ? styles.NavLinkOpen : "",
                  ].join(" ")}
                  onClick={() => toggle("applications")}
                  aria-expanded={openMenu === "applications"}
                >
                  Applications <FiChevronDown />
                </button>

                <AnimatePresence>
                  {openMenu === "applications" && (
                    <motion.div
                      className={[styles.Dropdown, styles.DropdownWide].join(
                        " "
                      )}
                      {...dropdownMotion}
                    >
                      <ul className={styles.DropdownGrid}>
                        {applications.map((a) => (
                          <li key={a.id}>
                            <Link
                              href={`/products?applications=${encodeURIComponent(
                                a.name
                              )}`}
                              onClick={closeAll}
                            >
                              {a.name}
                            </Link>
                          </li>
                        ))}
                        {!applications.length && (
                          <li>
                            <Link href="/products" onClick={closeAll}>
                              All products
                            </Link>
                          </li>
                        )}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link href="/#quality" className={styles.NavLink}>
                Quality
              </Link>
              <Link href="/#about" className={styles.NavLink}>
                About
              </Link>

              <div className={styles.NavItem}>
                <button
                  type="button"
                  className={[
                    styles.NavLink,
                    openMenu === "help" ? styles.NavLinkOpen : "",
                  ].join(" ")}
                  onClick={() => toggle("help")}
                  aria-expanded={openMenu === "help"}
                >
                  Support <FiChevronDown />
                </button>

                <AnimatePresence>
                  {openMenu === "help" && (
                    <motion.div className={styles.Dropdown} {...dropdownMotion}>
                      <ul className={styles.DropdownList}>
                        {HELP_LINKS.map((l) => (
                          <li key={l.href}>
                            <Link href={l.href} onClick={closeAll}>
                              <strong>{l.label}</strong>
                              <span>{l.desc}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </nav>

            <div className={styles.Actions}>
              <div className={styles.SearchSlot}>
                <SearchBox />
              </div>

              {/* Compact account entry point — mobile only, where the
                  utility bar (and its auth block) is hidden */}
              <button
                type="button"
                className={styles.MobileAccount}
                onClick={() =>
                  isAuthenticated
                    ? setMobileOpen(true)
                    : dispatch(openSignInModal(true))
                }
                aria-label={isAuthenticated ? "Your account" : "Sign in"}
              >
                {isAuthenticated ? (
                  <span className={styles.Avatar}>
                    {firstName.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <LuUser aria-hidden="true" />
                )}
              </button>

              <Link href="/contact-us" className={styles.QuoteBtn}>
                Request a quote
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ---------- Mobile drawer ---------- */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className={styles.DrawerScrim}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className={styles.Drawer}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Mobile menu"
            >
              <div className={styles.DrawerHead}>
                <Image
                  src="/assets/imgs/logo-navy.svg"
                  width={200}
                  height={42}
                  alt="Ingredients Bank"
                />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                >
                  <FiX />
                </button>
              </div>

              <div className={styles.DrawerBody}>
                <span className={styles.DrawerLabel}>Ship to</span>
                <div className={styles.DrawerRegion}>
                  <Suspense>
                    <RegionSelector />
                  </Suspense>
                </div>

                <span className={styles.DrawerLabel}>Categories</span>
                <ul className={styles.DrawerList}>
                  <li>
                    <Link href="/products?categories=" onClick={closeAll}>
                      All ingredients
                    </Link>
                  </li>
                  {categories.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={`/products?categories=${encodeURIComponent(
                          c.name
                        )}`}
                        onClick={closeAll}
                      >
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>

                <span className={styles.DrawerLabel}>Company</span>
                <ul className={styles.DrawerList}>
                  <li>
                    <Link href="/#quality" onClick={closeAll}>
                      Quality &amp; compliance
                    </Link>
                  </li>
                  <li>
                    <Link href="/#about" onClick={closeAll}>
                      About us
                    </Link>
                  </li>
                  {HELP_LINKS.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={closeAll}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>

                <span className={styles.DrawerLabel}>Talk to us</span>
                <ul className={styles.DrawerList}>
                  <li>
                    <a href="tel:+971553599144">+971 55 359 9144</a>
                  </li>
                  <li>
                    <a href="mailto:support@ingredientsbank.com">
                      support@ingredientsbank.com
                    </a>
                  </li>
                </ul>

                {isAuthenticated && (
                  <>
                    <span className={styles.DrawerLabel}>Your account</span>
                    <ul className={styles.DrawerList}>
                      {ACCOUNT_LINKS.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} onClick={closeAll}>
                            {l.label}
                          </Link>
                        </li>
                      ))}
                      <li>
                        <button type="button" onClick={handleLogout}>
                          Sign out
                        </button>
                      </li>
                    </ul>
                  </>
                )}
              </div>

              <div className={styles.DrawerFoot}>
                {!isAuthenticated ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        setMobileOpen(false);
                        dispatch(openSignInModal(true));
                      }}
                    >
                      Sign in
                    </button>
                    <Link
                      href="/sign-up"
                      className="btn btn-primary"
                      onClick={closeAll}
                    >
                      Create account
                    </Link>
                  </>
                ) : (
                  <Link
                    href="/contact-us"
                    className="btn btn-primary"
                    onClick={closeAll}
                  >
                    Request a quote
                  </Link>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Scrim behind open desktop dropdowns */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            className={styles.MenuScrim}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpenMenu(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
