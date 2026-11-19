"use client";
import React from "react";
import { useDispatch } from "react-redux";
import Link from "next/link";
import { readRegion } from "@/utils/region";
import Image from "next/image";
import { LuLock, LuArrowRight } from "react-icons/lu";

import { openSignInModal } from "@/redux/features/SignIn/SignInSlice";

import styles from "./Product.module.css";

const Product = ({ product, isAuthenticated }) => {
  const dispatch = useDispatch();

  const regionObj = readRegion();
  let regionId = 5;
  if (regionObj) {
    const region = regionObj;
    regionId = region.id;
  }

  const href = `/products/${product.id}?region=${regionId}`;

  return (
    <article className={styles.Product}>
      <Link href={href} className={styles.Image} tabIndex={-1} aria-hidden="true">
        <Image
          src={product.images[0].url}
          width={360}
          height={360}
          alt=""
          loading="lazy"
        />
      </Link>

      <div className={styles.Body}>
        <div className={styles.Name}>
          <h3>
            <Link href={href}>
              <span className={styles.Stretch} />
              {product.name}
            </Link>
          </h3>
          {product.alternate_name ? <p>{product.alternate_name}</p> : null}
        </div>

        <div className={styles.Foot}>
          {!isAuthenticated ? (
            <button
              type="button"
              className={styles.Login}
              onClick={() => dispatch(openSignInModal(true))}
            >
              <LuLock aria-hidden="true" />
              Sign in for price
            </button>
          ) : (
            <span className={styles.Price}>
              {product.price} <small>/ kg</small>
            </span>
          )}
          <span className={styles.Go} aria-hidden="true">
            <LuArrowRight />
          </span>
        </div>
      </div>
    </article>
  );
};

export default Product;
