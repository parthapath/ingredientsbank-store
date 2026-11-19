import Link from "next/link";
import Image from "next/image";
import { LuArrowUpRight } from "react-icons/lu";

import styles from "./Category.module.css";

const Category = ({ category }) => {
  const href = `/products?categories=${encodeURIComponent(category.name)}`;

  return (
    <Link href={href} className={styles.Category}>
      <div className={styles.Image}>
        <Image
          src={category.photo}
          width={420}
          height={420}
          alt=""
          loading="lazy"
        />
        <span className={styles.Scrim} aria-hidden="true" />
      </div>
      <div className={styles.Desc}>
        <h3>{category.name}</h3>
        <span className={styles.Arrow} aria-hidden="true">
          <LuArrowUpRight />
        </span>
      </div>
    </Link>
  );
};

export default Category;
