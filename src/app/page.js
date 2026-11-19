import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import {
  LuShieldCheck,
  LuFlaskConical,
  LuTruck,
  LuFileText,
  LuGlobe,
  LuHeartHandshake,
  LuScale,
  LuArrowRight,
  LuCheck,
} from "react-icons/lu";

import styles from "./page.module.css";

import { checkAuth } from "@/utils/checkAuth";
import customFetch from "@/utils/fetch.util";

import ErrorBoundary from "@/components/ErrorBoundary/ErrorBoundary";
import CategoryList from "@/components/CategoryList/CategoryList";
import Regions from "@/components/Regions/Regions";
import Reveal from "@/components/Reveal/Reveal";
import Stagger, { StaggerItem } from "@/components/Reveal/Stagger";
import Counter from "@/components/Counter/Counter";

export const metadata = {
  title: "Nutraceutical Ingredients Supplier",
  description:
    "Ingredients Bank supplies certified nutraceutical ingredients — standardised botanical extracts, vitamins, amino acids and proteins — to formulators in the USA, UK, EU and UAE.",
};

const CERTIFICATES = [
  { src: "/assets/imgs/certificates/fssc-22000.png", alt: "FSSC 22000", w: 208, h: 38 },
  { src: "/assets/imgs/certificates/kosher.png", alt: "Kosher", w: 62, h: 62 },
  { src: "/assets/imgs/certificates/halal.png", alt: "Halal India", w: 56, h: 56 },
  { src: "/assets/imgs/certificates/gmp-quality.png", alt: "GMP Quality", w: 56, h: 56 },
  { src: "/assets/imgs/certificates/fda.png", alt: "FDA", w: 96, h: 47 },
  { src: "/assets/imgs/certificates/usda-organic.png", alt: "USDA Organic", w: 62, h: 62 },
];

const WHY_US = [
  {
    icon: <LuFlaskConical />,
    title: "Formulation-grade consistency",
    body: "Actives standardised by HPLC and released only against a specification your R&D team can build on.",
  },
  {
    icon: <LuScale />,
    title: "Global regulatory alignment",
    body: "Dossiers prepared against US, EU, UK and GCC requirements so registration does not stall your launch.",
  },
  {
    icon: <LuTruck />,
    title: "Stock close to your plant",
    body: "Distribution centres in the USA, UK, EU and UAE keep lead times short and duties predictable.",
  },
  {
    icon: <LuHeartHandshake />,
    title: "Annual contracts, honoured",
    body: "Your yearly demand is planned as a dedicated project with reserved capacity and locked pricing.",
  },
  {
    icon: <LuFileText />,
    title: "Documentation on day one",
    body: "TDS, COA, MSDS, allergen and origin statements are issued with every batch — never chased.",
  },
  {
    icon: <LuShieldCheck />,
    title: "Audited food-safety culture",
    body: "FSSC 22000 certified manufacturing with in-process testing at every stage, not just at release.",
  },
];

const PROCESS = [
  {
    step: "01",
    title: "Sourcing & identity",
    body: "Raw material is traced to the farm, botanically authenticated and screened before it enters the plant.",
  },
  {
    step: "02",
    title: "Standardised extraction",
    body: "Water and ethanol extraction routes tuned to protect the actives and keep solvent residues undetectable.",
  },
  {
    step: "03",
    title: "Release testing",
    body: "Assay, heavy metals, pesticides, residual solvents and microbiology — every batch, every time.",
  },
  {
    step: "04",
    title: "Global despatch",
    body: "Packed, documented and shipped from the distribution centre closest to your manufacturing site.",
  },
];

const DOSSIER = [
  "Technical data sheet",
  "Certificate of analysis",
  "Material safety data sheet",
  "Allergen & origin statement",
];

const fetchAllCategories = async () => {
  const response = await customFetch("/categories");
  if (!response.ok) {
    throw new Error("Failed to fetch Categories");
  }
  return response.json();
};

const OurCategories = async () => {
  const categories = await fetchAllCategories();
  return <CategoryList categories={categories} />;
};

const Home = async () => {
  const isAuthenticated = checkAuth();

  return (
    <div className={styles.Home}>
      {/* ---------------------------------------------- Hero */}
      <section className={styles.Hero}>
        <div className={styles.HeroGlow} aria-hidden="true" />
        <div className={["container", styles.HeroInner].join(" ")}>
          <div className={styles.HeroCopy}>
            <Reveal variant="up">
              <span className={styles.HeroEyebrow}>
                <LuGlobe aria-hidden="true" />
                Supplying formulators in 40+ markets
              </span>
            </Reveal>

            <Reveal variant="up" delay={0.06}>
              {/* nbsp keeps "your formulation" together so the line breaks
                  after "Ingredients" rather than orphaning a word */}
              <h1>
                Ingredients your&nbsp;formulation
                <span> can rely on.</span>
              </h1>
            </Reveal>

            <Reveal variant="up" delay={0.12}>
              <p className={styles.HeroLead}>
                Standardised botanical extracts, vitamins, amino acids and
                proteins — manufactured in India under FSSC 22000 and released
                from distribution centres in the USA, UK, EU and UAE.
              </p>
            </Reveal>

            <Reveal variant="up" delay={0.18}>
              <div className={styles.HeroActions}>
                <Link href="/products?categories=" className="btn btn-light">
                  Browse the catalogue
                  <LuArrowRight aria-hidden="true" />
                </Link>
                <Link href="/contact-us" className={styles.HeroGhost}>
                  Request a quote
                </Link>
              </div>
            </Reveal>

            <Reveal variant="up" delay={0.24}>
              <div className={styles.HeroRegions}>
                <span className={styles.HeroRegionsLabel}>Procure from</span>
                <div className={styles.HeroRegionsList}>
                  <Regions />
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal variant="left" delay={0.15} className={styles.HeroAside}>
            <div className={styles.Dossier}>
              <div className={styles.DossierHead}>
                <span className={styles.DossierBadge}>
                  <LuShieldCheck aria-hidden="true" />
                  FSSC 22000
                </span>
                <h2>Every batch ships with</h2>
              </div>
              <ul className={styles.DossierList}>
                {DOSSIER.map((d) => (
                  <li key={d}>
                    <LuCheck aria-hidden="true" />
                    {d}
                  </li>
                ))}
              </ul>
              <div className={styles.DossierFoot}>
                <div>
                  <strong>
                    <Counter to={100} suffix="%" />
                  </strong>
                  <span>Batches tested at release</span>
                </div>
                <div>
                  <strong>
                    <Counter to={4} suffix="&nbsp;hubs" />
                  </strong>
                  <span>USA &middot; UK &middot; EU &middot; UAE</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

      </section>

      {/* ---------------------------------------------- Catalogue */}
      <section className={["section", styles.Catalogue].join(" ")}>
        <div className="container">
          <Reveal variant="up">
            <div className="section-head">
              <div>
                <span className="eyebrow">What we supply</span>
                <h2>Ingredient categories</h2>
                <p>
                  Ten families of actives and excipients, each backed by a full
                  technical dossier and available in sample, pilot and
                  commercial quantities.
                </p>
              </div>
              <Link href="/products?categories=" className={styles.HeadLink}>
                View all ingredients
                <LuArrowRight aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <ErrorBoundary>
            <Suspense fallback={<CategorySkeleton />}>
              <OurCategories isAuthenticated={isAuthenticated} />
            </Suspense>
          </ErrorBoundary>
        </div>
      </section>

      {/* ---------------------------------------------- Reach */}
      <section className={styles.Reach}>
        <div className={["container", styles.ReachInner].join(" ")}>
          <Reveal variant="right" className={styles.ReachCopy}>
            <span className="eyebrow">Global supply chain</span>
            <h2>Manufactured in India. Released where you formulate.</h2>
            <p className="lead">
              Ingredients Bank is the digital front door to Novel Nutrients&rsquo;
              manufacturing. We hold stock in four regions so your procurement
              team buys locally, in local currency, with local lead times.
            </p>
            <Link href="/contact-us" className="btn btn-primary">
              Talk to a sourcing specialist
              <LuArrowRight aria-hidden="true" />
            </Link>
          </Reveal>

          <Stagger className={styles.Stats}>
            {[
              { value: 40, suffix: "+", label: "Markets served" },
              { value: 250, suffix: "+", label: "Catalogue ingredients" },
              { value: 6, suffix: "", label: "Global certifications" },
              { value: 15, suffix: " yrs", label: "Manufacturing heritage" },
            ].map((s) => (
              <StaggerItem key={s.label} className={styles.Stat}>
                <strong>
                  <Counter to={s.value} suffix={s.suffix} />
                </strong>
                <span>{s.label}</span>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ---------------------------------------------- Why us */}
      <section id="about" className={["section", styles.WhyUs].join(" ")}>
        <div className="container">
          <Reveal variant="up">
            <div className="section-head">
              <div>
                <span className="eyebrow">Why Ingredients Bank</span>
                <h2>Built for people who have to defend the spec</h2>
                <p>
                  We acquire, develop and supply ingredients for the
                  nutraceutical industry — and we document them the way a
                  regulated manufacturer needs them documented.
                </p>
              </div>
            </div>
          </Reveal>

          <Stagger className={styles.WhyGrid} gap={0.06}>
            {WHY_US.map((item) => (
              <StaggerItem key={item.title} className={styles.WhyCard}>
                <span className={styles.WhyIcon}>{item.icon}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ---------------------------------------------- Quality */}
      <section id="quality" className={styles.Quality}>
        <div className="container">
          <Reveal variant="up">
            <div className={["section-head", styles.QualityHead].join(" ")}>
              <div>
                <span className="eyebrow">Quality &amp; compliance</span>
                <h2>Four checkpoints between the farm and your plant</h2>
              </div>
              <p>
                Continual global food hygiene and safety practice means product
                is tested at every stage of the process — not sampled at the
                end.
              </p>
            </div>
          </Reveal>

          <Stagger className={styles.Process} gap={0.08}>
            {PROCESS.map((p) => (
              <StaggerItem key={p.step} className={styles.ProcessStep}>
                <span className={styles.ProcessNum}>{p.step}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal variant="up" delay={0.1}>
            <ul className={styles.CertGrid}>
              {CERTIFICATES.map((c) => (
                <li key={c.alt}>
                  <Image
                    src={c.src}
                    width={c.w}
                    height={c.h}
                    alt={c.alt}
                    loading="lazy"
                  />
                  <span>{c.alt}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------- CTA */}
      <section className={styles.Cta}>
        <div className="container">
          <Reveal variant="up">
            <div className={styles.CtaCard}>
              <div>
                <span className="eyebrow">Your trusted ingredients partner</span>
                <h2>Tell us what you are formulating.</h2>
                <p>
                  Send us the specification, the volume and the market. We come
                  back with availability, documentation and a landed price —
                  wherever you are.
                </p>
              </div>
              <div className={styles.CtaActions}>
                <Link href="/contact-us" className="btn btn-light">
                  Request a quote
                  <LuArrowRight aria-hidden="true" />
                </Link>
                {!isAuthenticated ? (
                  <Link href="/sign-up" className={styles.HeroGhost}>
                    Create a trade account
                  </Link>
                ) : (
                  <Link href="/products" className={styles.HeroGhost}>
                    Browse ingredients
                  </Link>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

const CategorySkeleton = () => (
  <div className={styles.CatSkeleton}>
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} className="skeleton" />
    ))}
  </div>
);

export default Home;
