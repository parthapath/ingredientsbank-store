import Link from "next/link";

import styles from "./CategoryMenu.module.css";

/*
 * The royal-blue categories panel, on the product listing (as a filter)
 * and on the product details page (as links into the listing).
 *
 * active: the selected category's name, or a list of names (a product in
 * several categories); "" selects All ingredients and null selects nothing.
 * With onSelect each item is a button that calls onSelect(name) ("" for
 * All ingredients); without it each item links to the listing filtered by
 * that category.
 */

const same = (a, b) =>
  String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

const CategoryMenu = ({ categories = [], active = null, onSelect }) => {
  const items = [
    { key: "all", name: "All ingredients", value: "" },
    ...categories.map((c) => ({ key: c.id, name: c.name, value: c.name })),
  ];
  const activeNames = active === null || active === undefined ? [] : [].concat(active);
  const Wrapper = onSelect ? "div" : "nav";

  return (
    <Wrapper
      className={styles.CategoryMenu}
      aria-label={onSelect ? undefined : "Categories"}
    >
      <h2 className={styles.Title}>Categories</h2>
      <ul className={styles.List}>
        {items.map((item) => {
          const isActive = activeNames.some((name) => same(item.value, name));
          return (
            <li key={item.key}>
              {onSelect ? (
                <button
                  type="button"
                  className={isActive ? styles.Active : undefined}
                  aria-pressed={isActive}
                  onClick={() => onSelect(item.value)}
                >
                  {item.name}
                </button>
              ) : (
                <Link
                  href={`/products?categories=${encodeURIComponent(item.value)}`}
                  className={isActive ? styles.Active : undefined}
                  aria-current={isActive ? "true" : undefined}
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </Wrapper>
  );
};

export default CategoryMenu;
