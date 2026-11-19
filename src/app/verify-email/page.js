"use client";
import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import axios from "../../axios";

import { useAuth } from "@/hooks/useAuth";
import { openSignInModal } from "@/redux/features/SignIn/SignInSlice";

import styles from "./page.module.css";

import Button from "@/components/Button/Button";
import ErrorMessages from "@/components/ErrorMessages/ErrorMessages";

const VerifyEmail = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const isAuthenticated = useAuth();

  if (isAuthenticated) {
    router.push("/");
  }

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const searchParams = useSearchParams();

  useEffect(() => {
    const values = {
      token: searchParams.get("token"),
    };
    if (!values.token) {
      setError({
        message:
          "This verification link isn't complete. Please open the link from your email again.",
      });
      return;
    }
    axios
      .post("/users/verify-email", values)
      .then(() => {
        setSuccess(true);
      })
      .catch((error) => {
        // An expired link explains how to get a new one (via sign-in)
        const message = error.response?.data?.message;
        setError({
          message:
            error.response?.status < 500 && message
              ? message
              : "We couldn't verify your email just now. Please open the link again.",
        });
      });
  }, [searchParams]);

  const signInBtn = (
    <div className={styles.Actions}>
      <Button
        btnType="Primary"
        type="button"
        clicked={() => dispatch(openSignInModal(true))}
      >
        Sign in
      </Button>
    </div>
  );

  return (
    <div className={["page-wrapper", styles.Account].join(" ")}>
      <div className={["container", styles.Container].join(" ")}>
        <div className={styles.Content}>
          <div className={styles.PageHeader}>
            <h1>Email Verification</h1>
          </div>
          <div className={styles.PageContent}>
            {error ? (
              <>
                <ErrorMessages error={error} />
                {signInBtn}
              </>
            ) : null}

            {success ? (
              <>
                <div className={styles.Notes}>
                  <p>Your email has been successfully verified</p>
                </div>
                {signInBtn}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

const VerifyEmailWithSuspense = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyEmail />
    </Suspense>
  );
};

export default VerifyEmailWithSuspense;
