"use client";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { LuFileText, LuFlaskConical, LuMessageSquare } from "react-icons/lu";

import styles from "./ProductActions.module.css";

import { openSignInModal } from "@/redux/features/SignIn/SignInSlice";
import { openProductEnquiryModal } from "@/redux/features/ProductEnquiry/ProductEnquirySlice";

import SampleRequestForm from "../SampleRequestForm/SampleRequestForm";
import QuoteRequestForm from "../QuoteRequestForm/QuoteRequestForm";

// Signing in reloads the page, so the button they pressed is remembered here
// and its form opens once they're back (if it was within the last 10 minutes)
const PENDING_KEY = "pendingProductAction";
const PENDING_FOR_MS = 10 * 60 * 1000;

/*
 * Request Quote, Request Sample and Add to Enquiry for one product.
 * product: { id, name, code, pack_sizes: [{ id, name }] }
 */
const ProductActions = ({ product, isAuthenticated }) => {
  const dispatch = useDispatch();
  const [openForm, setOpenForm] = useState(null); // "sample" | "quote" | null

  const start = useCallback(
    (action) => {
      if (action === "enquiry") {
        dispatch(
          openProductEnquiryModal({
            product: { id: product.id, name: product.name, code: product.code },
          })
        );
      } else if (action === "sample" || action === "quote") {
        setOpenForm(action);
      }
    },
    [dispatch, product]
  );

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    try {
      const pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) || "null");
      if (pending && pending.productId === product.id) {
        sessionStorage.removeItem(PENDING_KEY);
        if (Date.now() - pending.at < PENDING_FOR_MS) {
          start(pending.action);
        }
      }
    } catch (error) {
      // Storage unavailable: they can simply press the button again
    }
  }, [isAuthenticated, product.id, start]);

  const handle = (action) => {
    if (isAuthenticated) {
      start(action);
      return;
    }
    try {
      sessionStorage.setItem(
        PENDING_KEY,
        JSON.stringify({ productId: product.id, action, at: Date.now() })
      );
    } catch (error) {
      // Storage unavailable: they'll press the button again after signing in
    }
    dispatch(openSignInModal(true));
  };

  return (
    <div className={styles.ProductActions}>
      <div className={styles.Buttons}>
        <button
          type="button"
          className={["btn btn-primary", styles.Navy].join(" ")}
          onClick={() => handle("sample")}
        >
          <LuFlaskConical aria-hidden="true" />
          Request Sample
        </button>
        <button
          type="button"
          className={["btn btn-accent", styles.Blue].join(" ")}
          onClick={() => handle("quote")}
        >
          <LuFileText aria-hidden="true" />
          Request Quote
        </button>
        <button
          type="button"
          className={["btn", styles.Ghost].join(" ")}
          onClick={() => handle("enquiry")}
        >
          <LuMessageSquare aria-hidden="true" />
          Add to Enquiry
        </button>
      </div>
      {!isAuthenticated ? (
        <p className={styles.Hint}>
          <button type="button" onClick={() => dispatch(openSignInModal(true))}>
            Sign in
          </button>{" "}
          or <Link href="/sign-up">create an account</Link> to see prices and
          order online.
        </p>
      ) : (
        <>
          <SampleRequestForm
            show={openForm === "sample"}
            product={product}
            onClose={() => setOpenForm(null)}
          />
          <QuoteRequestForm
            show={openForm === "quote"}
            product={product}
            onClose={() => setOpenForm(null)}
          />
        </>
      )}
    </div>
  );
};

export default ProductActions;
