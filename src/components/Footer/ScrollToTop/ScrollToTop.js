"use client";
import React from "react";
import { IoIosArrowUp } from "react-icons/io";

import styles from "./ScrollToTop.module.css";

const ScrollToTop = () => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <button type="button" className={styles.ScrollToTop} onClick={scrollToTop}>
      <IoIosArrowUp aria-hidden="true" />
      <span className={styles.Label}>Go to top</span>
    </button>
  );
};

export default ScrollToTop;
