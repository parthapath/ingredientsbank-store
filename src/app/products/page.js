"use client";
import { useState, useEffect, Suspense, useCallback, useMemo } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { readRegion } from "@/utils/region";
import dynamic from "next/dynamic";
import axios from "../../axios";
import { LuSlidersHorizontal, LuX, LuChevronRight, LuSearchX } from "react-icons/lu";

import { useAuth } from "@/hooks/useAuth";

import styles from "./page.module.css";

import ProductsList from "@/components/ProductsList/ProductsList";
import Checkbox from "@/components/FormElements/Checkbox/Checkbox";

const ReactPaginate = dynamic(() => import("react-paginate"), { ssr: false });

const useCategories = () => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      axios
        .get("/categories")
        .then((response) => {
          setCategories(response.data);
        })
        .catch((error) => {
          console.error("Error fetching categories:", error);
        });
    };
    fetchCategories();
  }, []);

  return categories;
};

const useApplications = () => {
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const fetchApplications = async () => {
      axios
        .get("/applications")
        .then((response) => {
          setApplications(response.data);
        })
        .catch((error) => {
          console.error("Error fetching applications:", error);
        });
    };
    fetchApplications();
  }, []);

  return applications;
};

const useProducts = (page, selectedCategories, selectedApplications) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageInfo, setPageInfo] = useState({
    pageCount: 0,
    recordCount: 0,
    recordRange: { start: 0, end: 0 },
  });

  useEffect(() => {
    const fetchProducts = async () => {
      const regionObj = readRegion();
      let regionId = 5;
      if (regionObj) {
        const region = regionObj;
        regionId = region.id;
      }
      setLoading(true);
      try {
        const response = await axios.get(
          `/products?page=${page}&per-page=20&region=${regionId}&categories=${selectedCategories}&applications=${selectedApplications.join(
            ","
          )}`
        );
        setProducts(response.data);
        setPageInfo({
          pageCount: parseInt(response.headers["x-pagination-page-count"]),
          recordCount: parseInt(response.headers["x-pagination-total-count"]),
          recordRange: {
            start: parseInt(response.headers["x-pagination-start-record"]),
            end: parseInt(response.headers["x-pagination-end-record"]),
          },
        });
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };
    if (selectedCategories !== false) {
      fetchProducts();
    }
  }, [selectedCategories, selectedApplications, page]);

  return { products, pageInfo, loading };
};

const Products = () => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const isAuthenticated = useAuth();

  const selectedPage = searchParams.get("page");
  const queryCategories = searchParams.get("categories");
  const queryApplications = searchParams.get("applications");

  const [selectedCategories, setSelectedCategories] = useState(
    queryCategories || ""
  );
  const [selectedApplications, setSelectedApplications] = useState(() =>
    queryApplications ? queryApplications.split(",").filter(Boolean) : []
  );
  const [page, setPage] = useState(selectedPage ? parseInt(selectedPage) : 1);
  const [filterOpen, setFilterOpen] = useState(false);

  const categories = useCategories();
  const applications = useApplications();
  const { products, pageInfo, loading } = useProducts(
    page,
    selectedCategories,
    selectedApplications
  );

  const activeCount =
    (selectedCategories ? 1 : 0) + selectedApplications.length;

  const updateSearchParam = useCallback(
    ({ key, value }) => {
      const params = new URLSearchParams(searchParams);
      params.set(key, value);
      return `${pathname}?${params.toString()}`;
    },
    [searchParams, pathname]
  );

  const handleCategoryFilter = useCallback((val) => {
    setSelectedCategories(val);
  }, []);

  const clearSelectedCategories = useCallback(() => {
    setSelectedCategories("");
  }, []);

  const handleApplicationFilter = useCallback((val) => {
    setSelectedApplications((prev) =>
      prev.includes(val)
        ? prev.filter((value) => value !== val)
        : [...prev, val]
    );
  }, []);

  const clearAll = useCallback(() => {
    setSelectedCategories("");
    setSelectedApplications([]);
  }, []);

  useEffect(() => {
    router.push(
      updateSearchParam({ key: "categories", value: selectedCategories })
    );
  }, [router, selectedCategories, updateSearchParam]);

  useEffect(() => {
    router.push(
      updateSearchParam({
        key: "applications",
        value: selectedApplications.join(","),
      })
    );
  }, [router, selectedApplications, updateSearchParam]);

  useEffect(() => {
    const handlePopState = () => {
      const newParams = new URLSearchParams(window.location.search);
      const newPage = newParams.get("page");
      const newCategories = newParams.get("categories");
      const newApplications = newParams.get("applications");

      setPage(newPage ? parseInt(newPage) : 1);
      setSelectedCategories(newCategories || "");
      setSelectedApplications(
        newApplications ? newApplications.split(",").filter(Boolean) : []
      );
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = filterOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [filterOpen]);

  const handlePageClick = useCallback(
    (e) => {
      const newPage = e.selected + 1;
      setPage(newPage);
      router.push(updateSearchParam({ key: "page", value: newPage }));
      window.scrollTo(0, 0);
    },
    [router, updateSearchParam]
  );

  const memoizedProductsList = useMemo(
    () => (
      <ProductsList products={products} isAuthenticated={isAuthenticated} />
    ),
    [products, isAuthenticated]
  );

  return (
    <>
      <title>Ingredients | Ingredients Bank</title>
      <div className={["page-wrapper", styles.ProductsPage].join(" ")}>
        <div className="container">
          {/* ---------- Page header ---------- */}
          <header className={styles.PageHead}>
            <nav className={styles.Crumbs} aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <LuChevronRight aria-hidden="true" />
              <span>Ingredients</span>
              {selectedCategories ? (
                <>
                  <LuChevronRight aria-hidden="true" />
                  <span>{selectedCategories}</span>
                </>
              ) : null}
            </nav>
            <h1>{selectedCategories || "All ingredients"}</h1>
            <p>
              Standardised actives and excipients, each released against a
              published specification with full documentation.
            </p>
          </header>

          {/* ---------- Toolbar ---------- */}
          <div className={styles.Toolbar}>
            <span className={styles.Count}>
              {loading
                ? "Loading ingredients…"
                : pageInfo.recordCount > 0
                ? `Showing ${pageInfo.recordRange.start}–${pageInfo.recordRange.end} of ${pageInfo.recordCount}`
                : "No ingredients found"}
            </span>

            <div className={styles.Chips}>
              {selectedCategories ? (
                <button
                  type="button"
                  className={styles.Chip}
                  onClick={clearSelectedCategories}
                >
                  {selectedCategories}
                  <LuX aria-hidden="true" />
                </button>
              ) : null}
              {selectedApplications.map((a) => (
                <button
                  type="button"
                  key={a}
                  className={styles.Chip}
                  onClick={() => handleApplicationFilter(a)}
                >
                  {a}
                  <LuX aria-hidden="true" />
                </button>
              ))}
              {activeCount > 1 ? (
                <button
                  type="button"
                  className={styles.ClearAll}
                  onClick={clearAll}
                >
                  Clear all
                </button>
              ) : null}
            </div>

            <button
              className={styles.FilterToggle}
              onClick={() => setFilterOpen(true)}
              aria-label="Open filters"
            >
              <LuSlidersHorizontal aria-hidden="true" />
              Filters
              {activeCount > 0 && (
                <span className={styles.FilterBadge}>{activeCount}</span>
              )}
            </button>
          </div>

          {filterOpen && (
            <div
              className={styles.FilterBackdrop}
              onClick={() => setFilterOpen(false)}
            />
          )}

          <div className={styles.PageContent}>
            {/* ---------- Sidebar / drawer ---------- */}
            <aside
              className={[
                styles.Filters,
                filterOpen ? styles.FiltersOpen : "",
              ].join(" ")}
            >
              <div className={styles.FilterHeader}>
                <span>Filters</span>
                <button
                  className={styles.FilterClose}
                  onClick={() => setFilterOpen(false)}
                  aria-label="Close filters"
                >
                  <LuX />
                </button>
              </div>

              <div className={styles.FilterScroll}>
                <div className={styles.Filter}>
                  <h4>Categories</h4>
                  <ul className={styles.CategoryList}>
                    <li>
                      <button
                        type="button"
                        className={selectedCategories === "" ? styles.Active : ""}
                        onClick={() => {
                          clearSelectedCategories();
                          setFilterOpen(false);
                        }}
                      >
                        All ingredients
                      </button>
                    </li>
                    {categories.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={
                            selectedCategories === item.name ? styles.Active : ""
                          }
                          onClick={() => {
                            handleCategoryFilter(item.name);
                            setFilterOpen(false);
                          }}
                        >
                          {item.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.Filter}>
                  <h4>Applications</h4>
                  <ul className={styles.AppList}>
                    {applications.map((item) => (
                      <li key={item.id}>
                        <Checkbox
                          checked={selectedApplications.includes(item.name)}
                          name={String(item.id)}
                          change={() => handleApplicationFilter(item.name)}
                          label={item.name}
                        />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.FilterCta}>
                  <p>Cannot find the ingredient you need?</p>
                  <Link href="/contact-us" className="btn btn-primary btn-sm">
                    Ask our sourcing team
                  </Link>
                </div>
              </div>

              <div className={styles.FilterFoot}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setFilterOpen(false)}
                >
                  Show results
                </button>
              </div>
            </aside>

            {/* ---------- Results ---------- */}
            <div className={styles.ProductsWrapper}>
              {loading ? (
                <div className={styles.Skeletons}>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="skeleton" />
                  ))}
                </div>
              ) : products.length ? (
                <>
                  {memoizedProductsList}
                  {pageInfo.recordCount > 20 && (
                    <ReactPaginate
                      nextLabel="Next"
                      onPageChange={handlePageClick}
                      pageRangeDisplayed={3}
                      marginPagesDisplayed={2}
                      forcePage={page - 1}
                      pageCount={pageInfo.pageCount}
                      previousLabel="Previous"
                      pageClassName="page-item"
                      pageLinkClassName="page-link"
                      previousClassName="page-item"
                      previousLinkClassName="page-link"
                      nextClassName="page-item"
                      nextLinkClassName="page-link"
                      breakLabel="…"
                      breakClassName="page-item"
                      breakLinkClassName="page-link"
                      containerClassName="pagination"
                      activeClassName="active"
                      renderOnZeroPageCount={null}
                    />
                  )}
                </>
              ) : (
                <div className={styles.Empty}>
                  <LuSearchX aria-hidden="true" />
                  <h3>No ingredients match those filters</h3>
                  <p>
                    Try removing a filter, or tell us what you are looking for
                    and we will source it.
                  </p>
                  <div className={styles.EmptyActions}>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={clearAll}
                    >
                      Clear filters
                    </button>
                    <Link href="/contact-us" className="btn btn-primary">
                      Request an ingredient
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const ProductsWithSuspense = () => (
  <Suspense fallback={<div className="page-wrapper" />}>
    <Products />
  </Suspense>
);

export default ProductsWithSuspense;
