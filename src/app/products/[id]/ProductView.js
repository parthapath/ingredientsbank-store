import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import {
  LuAlertTriangle,
  LuAtom,
  LuChevronRight,
  LuDownload,
  LuEye,
  LuFileText,
  LuFolderOpen,
  LuGauge,
  LuGlobe,
  LuHash,
  LuHeart,
  LuImageOff,
  LuLayers,
  LuLock,
  LuPackage,
  LuTags,
} from "react-icons/lu";

import styles from "./page.module.css";

import customFetch from "@/utils/fetch.util";
import HtmlContent from "@/components/HtmlContent/HtmlContent";
import Purchase from "@/components/Purchase/Purchase";
import ProductActions from "@/components/ProductActions/ProductActions";
import SignInTrigger from "@/components/SignInTrigger/SignInTrigger";
import ErrorBoundary from "@/components/ErrorBoundary/ErrorBoundary";
import CategoryMenu from "@/components/CategoryMenu/CategoryMenu";

/*
 * The product details page (approved design: mockups/product-details.html).
 * Rows of the specification table only appear when the product has a value
 * for them; Country of Origin is always India.
 */

const cx = (...names) => names.filter(Boolean).join(" ");

// Rich-text fields can hold markup with no words in it, e.g. "<p>&nbsp;</p>"
const hasText = (html) =>
  Boolean(
    html &&
      String(html)
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .trim()
  );

// Editors often leave blank lines as "<li>&nbsp;</li>" or "<p>&nbsp;</p>",
// which would show as empty bullets or gaps
const tidyHtml = (html) =>
  String(html || "").replace(
    /<(li|p)(\s[^>]*)?>(?:\s|&nbsp;|<br\s*\/?>)*<\/\1>/gi,
    ""
  );

const clean = (value) => (value ? String(value).trim() : "");

const fetchList = async (path) => {
  const response = await customFetch(path);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${path}`);
  }
  return response.json();
};

const IndiaFlag = () => (
  <svg viewBox="0 0 30 20" aria-hidden="true">
    <rect width="30" height="20" fill="#fff" />
    <rect width="30" height="6.67" fill="#FF9933" />
    <rect y="13.33" width="30" height="6.67" fill="#138808" />
    <circle cx="15" cy="10" r="2.7" fill="none" stroke="#000080" strokeWidth="0.6" />
    <circle cx="15" cy="10" r="0.55" fill="#000080" />
  </svg>
);

const SpecRow = ({ icon, label, children }) => (
  <tr>
    <th scope="row">
      <span className={styles.Lbl}>
        {icon}
        {label}
      </span>
    </th>
    <td>{children}</td>
  </tr>
);

// Downloads go through /api/downloads, which checks the session. Signed-out
// visitors get the sign-in window instead of a link.
const FileList = ({ items, type, productId, isAuthenticated, icon, className }) => (
  <ul className={cx(styles.DocList, className)}>
    {items.map((item) => (
      <li key={item.id}>
        {isAuthenticated ? (
          <a
            href={`/api/downloads/${type}/${productId}/${item.id}`}
            target="_blank"
            rel="noreferrer"
          >
            {icon}
            <span>{item.name}</span>
            <LuDownload className={styles.DocAction} aria-hidden="true" />
          </a>
        ) : (
          <SignInTrigger
            className={styles.DocRow}
            aria-label={`${item.name} — sign in to download`}
          >
            {icon}
            <span>{item.name}</span>
          </SignInTrigger>
        )}
      </li>
    ))}
  </ul>
);

const TechnicalDossier = async ({ productId, isAuthenticated }) => {
  const documents = await fetchList(`/products/${productId}/documents`);
  if (!documents.length) {
    return null;
  }
  return (
    <section className={cx(styles.Card, styles.DossierCard)} aria-labelledby="dossier-title">
      <h2 className={styles.CardTitle} id="dossier-title">
        Technical Dossier
      </h2>
      <p className={styles.DossierSub}>
        All documents <span className={styles.Count}>{documents.length}</span>
      </p>
      <FileList
        items={documents}
        type="documents"
        productId={productId}
        isAuthenticated={isAuthenticated}
        icon={<LuFileText aria-hidden="true" />}
      />
      {!isAuthenticated ? (
        <>
          <SignInTrigger className={cx("btn btn-primary", styles.DossierBtn)}>
            <LuFolderOpen aria-hidden="true" />
            View Technical Dossier
          </SignInTrigger>
          <p className={styles.Note}>
            <LuLock aria-hidden="true" />
            Sign in to download documents
          </p>
        </>
      ) : null}
    </section>
  );
};


const ProductView = ({ product, categories = [], isAuthenticated }) => {
  const hasMenu = categories.length > 0;
  const name = clean(product.name);
  const code = clean(product.code);
  const category = product.categories && product.categories[0]
    ? product.categories[0].category
    : null;
  // Every category the product is in, highlighted in the categories menu
  const productCategories = (product.categories || [])
    .map((item) => item.category)
    .filter(Boolean);
  const image = product.images && product.images[0] ? product.images[0].url : null;
  const packSizes = product.pack_sizes || [];
  const applications = (product.applications || [])
    .map((item) => item.application)
    .filter(Boolean);
  const showBenefits = hasText(product.benefits);

  return (
    <div className={cx("page-wrapper", styles.ProductDetailsPage)}>
      <div className="container">
        <div className={cx(styles.Layout, hasMenu && styles.WithMenu)}>
          <div className={styles.Main}>
            <nav className={cx(styles.Crumbs, styles.Reveal)} aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <LuChevronRight aria-hidden="true" />
              {category ? (
                <>
                  <Link
                    className={styles.Cat}
                    href={`/products?categories=${encodeURIComponent(category)}`}
                  >
                    {category}
                  </Link>
                  <LuChevronRight aria-hidden="true" />
                </>
              ) : (
                <>
                  <Link className={styles.Cat} href="/products?categories=">
                    Ingredients
                  </Link>
                  <LuChevronRight aria-hidden="true" />
                </>
              )}
              <span aria-current="page">{name}</span>
            </nav>

            <h1 className={cx(styles.Title, styles.Reveal)}>{name}</h1>

            <div className={cx(styles.TopGrid, styles.Reveal, styles.D2)}>
              {/* ---------------- Product image ---------------- */}
              <figure className={cx(styles.Card, styles.MediaCard)}>
                <div className={styles.Media}>
                  {image ? (
                    <Image
                      src={image}
                      alt={name}
                      fill
                      priority
                      sizes={
                        hasMenu
                          ? "(max-width: 860px) 100vw, (min-width: 1280px) 400px, 42vw"
                          : "(max-width: 860px) 100vw, 42vw"
                      }
                      className={styles.MediaImage}
                    />
                  ) : (
                    <div className={styles.NoImage}>
                      <LuImageOff aria-hidden="true" />
                      <span>Image coming soon</span>
                    </div>
                  )}
                </div>
              </figure>

              {/* ---------------- Specification ---------------- */}
              <div className={styles.SpecCol}>
                <section className={cx(styles.Card, styles.SpecCard)} aria-labelledby="spec-title">
                  <h2 className={styles.CardTitle} id="spec-title">
                    Nutritional Raw Material
                  </h2>
                  <table className={styles.SpecTable}>
                    <tbody>
                      {code ? (
                        <SpecRow icon={<LuHash aria-hidden="true" />} label="Product Code">
                          <span className={styles.Code}>{code}</span>
                        </SpecRow>
                      ) : null}
                      {clean(product.alternate_name) ? (
                        <SpecRow icon={<LuTags aria-hidden="true" />} label="Alternate Name">
                          {clean(product.alternate_name)}
                        </SpecRow>
                      ) : null}
                      {clean(product.appearance) ? (
                        <SpecRow icon={<LuEye aria-hidden="true" />} label="Appearance">
                          {clean(product.appearance)}
                        </SpecRow>
                      ) : null}
                      {clean(product.assay) ? (
                        <SpecRow
                          icon={<LuGauge aria-hidden="true" />}
                          label="Assay / Standardization"
                        >
                          {clean(product.assay)}
                        </SpecRow>
                      ) : null}
                      {hasText(product.highlights) ? (
                        <SpecRow
                          icon={<LuAtom aria-hidden="true" />}
                          label="Active Constituents / Principles"
                        >
                          <div className={styles.Rich}>
                            <HtmlContent html={tidyHtml(product.highlights)} />
                          </div>
                        </SpecRow>
                      ) : null}
                      {packSizes.length ? (
                        <SpecRow icon={<LuPackage aria-hidden="true" />} label="Pack Size">
                          <span className={styles.Chips}>
                            {packSizes.map((size) => (
                              <span key={size.id} className={styles.Chip}>
                                {size.name}
                              </span>
                            ))}
                            <span className={styles.Muted}>Net weight</span>
                          </span>
                        </SpecRow>
                      ) : null}
                      <SpecRow icon={<LuGlobe aria-hidden="true" />} label="Country of Origin">
                        <span className={styles.Origin}>
                          <IndiaFlag />
                          India
                        </span>
                      </SpecRow>
                      {applications.length ? (
                        <SpecRow icon={<LuLayers aria-hidden="true" />} label="Applications">
                          <span className={styles.Chips}>
                            {applications.map((application) => (
                              <Link
                                key={application}
                                className={styles.Chip}
                                href={`/products?applications=${encodeURIComponent(application)}`}
                              >
                                {application}
                              </Link>
                            ))}
                          </span>
                        </SpecRow>
                      ) : null}
                      {showBenefits ? (
                        <SpecRow
                          icon={<LuHeart aria-hidden="true" />}
                          label={
                            <span>
                              Benefits
                              <sup>
                                <a href="#disclaimer" aria-label="See the disclaimer">
                                  *
                                </a>
                              </sup>
                            </span>
                          }
                        >
                          <div className={cx(styles.Rich, styles.Ticks)}>
                            <HtmlContent html={tidyHtml(product.benefits)} />
                          </div>
                        </SpecRow>
                      ) : null}
                    </tbody>
                  </table>
                </section>

                {/* Prices and ordering are for signed-in customers */}
                {isAuthenticated ? (
                  <section className={cx(styles.Card, styles.BuyCard)} aria-labelledby="buy-title">
                    <h2 className={styles.CardTitle} id="buy-title">
                      Buy online
                    </h2>
                    <Purchase id={product.id} name={name} alternateName={product.alternate_name} />
                  </section>
                ) : null}

                <ProductActions
                  product={{
                    id: product.id,
                    name,
                    code: code || null,
                    pack_sizes: packSizes,
                  }}
                  isAuthenticated={isAuthenticated}
                />
              </div>
            </div>

            {/* Full width, above General Information and Technical Dossier.
                Shown on every product; the asterisk on Benefits points here. */}
            <p className={cx(styles.Disclaimer, styles.Reveal, styles.D3)} id="disclaimer">
              <LuAlertTriangle aria-hidden="true" />
              <span>
                <strong>Disclaimer{showBenefits ? "*" : ""}:</strong> These statements
                have not been evaluated by the U.S. Food and Drug Administration (FDA).
                This ingredient is not intended to diagnose, treat, cure, or prevent any
                disease.
              </span>
            </p>

            <div className={cx(styles.BottomGrid, styles.Reveal, styles.D3)}>
              {/* ---------------- General Information (the Description field) ---------------- */}
              {hasText(product.description) ? (
                <section className={cx(styles.Card, styles.InfoCard)} aria-labelledby="info-title">
                  <h2 className={styles.CardTitle} id="info-title">
                    General Information
                  </h2>
                  <div className={styles.Prose}>
                    <HtmlContent html={tidyHtml(product.description)} />
                  </div>
                </section>
              ) : (
                <div />
              )}

              {/* ---------------- Technical Dossier ---------------- */}
              <div className={styles.SideStack}>
                <ErrorBoundary>
                  <Suspense>
                    <TechnicalDossier productId={product.id} isAuthenticated={isAuthenticated} />
                  </Suspense>
                </ErrorBoundary>
              </div>
            </div>
          </div>

          {/* ---------------- Categories ----------------
              Left of the product from 1280px, below it on smaller screens */}
          {hasMenu ? (
            <div className={cx(styles.Sidebar, styles.Reveal, styles.D2)}>
              <CategoryMenu categories={categories} active={productCategories} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ProductView;
