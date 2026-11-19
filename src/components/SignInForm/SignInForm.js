"use client";
import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { Formik, Form } from "formik";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import * as Yup from "yup";
import axios from "../../axios";

import { openSignInModal } from "@/redux/features/SignIn/SignInSlice";
import { api_server } from "@/config";

import styles from "./SignInForm.module.css";

import Modal from "../Modal/Modal";
import FormikControl from "../FormikControl/FormikControl";
import Button from "../Button/Button";
import ErrorMessages from "@/components/ErrorMessages/ErrorMessages";

const SignInForm = () => {
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formId, setFormId] = useState(1);
  // Set when the password was right but the email isn't verified yet
  const [unverifiedEmail, setUnverifiedEmail] = useState(null);
  const [resendState, setResendState] = useState("idle"); // idle | sending | sent

  const router = useRouter();
  const showSignInModal = useSelector((state) => state.signIn.showSignInModal);
  const dispatch = useDispatch();

  const initialValues = {
    email: "",
    password: "",
  };

  const validationSchema = Yup.object({
    email: Yup.string()
      .required("Email is required")
      .test("regex", "Invalid Email ID", (val) => {
        const regExpEmail = new RegExp(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i);
        return regExpEmail.test(val);
      }),
    password: Yup.string().required("Password is required"),
  });

  const onSubmit = (values) => {
    setIsLoading(true);
    setError(null);
    setUnverifiedEmail(null);
    setResendState("idle");
    axios
      .post("/users/login", values)
      .then((response) => {
        const token = response.data.access_token;
        const jwtToken = jwtDecode(token);
        const expiresAt = new Date(jwtToken.exp * 1000);

        Cookies.set("token", token, {
          httpOnly: false,
          secure: true,
          expires: expiresAt,
          sameSite: "strict",
          path: "/",
        });
        localStorage.setItem("name", response.data.name);
        dispatch(openSignInModal(false));
        window.location.reload();
      })
      .catch((error) => {
        const data = error.response?.data;
        if (data?.code === 2003) {
          setUnverifiedEmail(values.email.trim());
        } else if (data?.message) {
          setError(data);
        } else {
          setError({
            message: "We couldn't sign you in just now. Please try again.",
          });
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const resendVerification = () => {
    setResendState("sending");
    setError(null);
    axios
      .post("/users/resend-verify-email", { email: unverifiedEmail })
      .then(() => {
        setResendState("sent");
      })
      .catch((error) => {
        setResendState("idle");
        const response = error.response;
        setError({
          message:
            response && response.status < 500 && response.data?.message
              ? response.data.message
              : "We couldn't send a new link just now. Please try again.",
        });
      });
  };

  const closeModal = () => {
    setFormId(formId + 1);
    setShowForgotPassword(false);
    setResetSuccess(false);
    setError(null);
    setUnverifiedEmail(null);
    setResendState("idle");
    dispatch(openSignInModal(false));
  };

  const handleSignUpBtn = () => {
    dispatch(openSignInModal(false));
    router.push("/sign-up");
  };

  const showResetForm = (val) => {
    setFormId(formId + 1);
    setShowForgotPassword(val);
    setError(null);
    setUnverifiedEmail(null);
  };

  const initialValuesReset = {
    email: "",
  };

  const validationSchemaReset = Yup.object({
    email: Yup.string()
      .required("Email is required")
      .test("regex", "Invalid Email ID", (val) => {
        const regExpEmail = new RegExp(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i);
        return regExpEmail.test(val);
      }),
  });

  const onSubmitReset = (values) => {
    setIsLoading(true);
    axios
      .post(`${api_server}/users/forgot-password`, values)
      .then(() => {
        setResetSuccess(true);
        setFormId(formId + 1);
      })
      .catch((error) => {
        setError(error.response.data);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <div className={styles.SignInForm}>
      <Modal
        show={showSignInModal}
        modalClosed={closeModal}
        width="800px"
        title="Login"
      >
        <div className={styles.Content}>
          <div className={styles.SignIn}>
            <div
              className={[
                "form-container modal-form",
                styles.FormContainer,
              ].join(" ")}
            >
              {!showForgotPassword ? (
                <Formik
                  key={formId}
                  initialValues={initialValues}
                  validationSchema={validationSchema}
                  onSubmit={onSubmit}
                >
                  {() => (
                    <Form>
                      <div className={["form-body", styles.FormBody].join(" ")}>
                        <FormikControl
                          control="input"
                          type="text"
                          label="Email"
                          name="email"
                        />

                        <FormikControl
                          control="password"
                          type="password"
                          label="Password"
                          name="password"
                        />
                      </div>

                      <div className={["form-actions", styles.FormActions].join(" ")}>
                        <Button
                          btnType="Primary"
                          type="submit"
                          isLoading={isLoading}
                          style={{ width: "100px" }}
                        >
                          Sign In
                        </Button>
                        <div
                          className={styles.ForgotPassword}
                          onClick={() => showResetForm(true)}
                        >
                          Forgot Password?
                        </div>
                      </div>
                    </Form>
                  )}
                </Formik>
              ) : (
                <>
                  {resetSuccess ? (
                    <div className={styles.ResetSuccess}>
                      <p>
                        Password reset instructions has been sent to your email
                        address.
                      </p>
                      <div className={styles.ContinueBtn}>
                        <Button
                          btnType="Primary"
                          type="button"
                          clicked={closeModal}
                        >
                          Continue
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Formik
                      key={formId}
                      initialValues={initialValuesReset}
                      validationSchema={validationSchemaReset}
                      onSubmit={onSubmitReset}
                    >
                      {() => (
                        <Form>
                          <div
                            className={["form-body", styles.FormBody].join(" ")}
                          >
                            <FormikControl
                              control="input"
                              type="text"
                              label="Email"
                              name="email"
                            />
                          </div>

                          <div className="form-actions">
                            <Button
                              btnType="Primary"
                              type="submit"
                              isLoading={isLoading}
                              style={{ width: "100px" }}
                            >
                              Submit
                            </Button>
                            <Button
                              btnType="Default"
                              type="button"
                              clicked={() => showResetForm(false)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </Form>
                      )}
                    </Formik>
                  )}
                </>
              )}
            </div>

            {unverifiedEmail && !showForgotPassword ? (
              <div className={styles.VerifyNotice}>
                <p>
                  <strong>Please verify your email address first.</strong> We
                  sent a verification link to {unverifiedEmail} when you signed
                  up.
                </p>
                {resendState === "sent" ? (
                  <p className={styles.VerifySent}>
                    New link sent. It works for 1 hour, so check your spam
                    folder if you can&apos;t see it.
                  </p>
                ) : (
                  <Button
                    btnType="Default"
                    type="button"
                    isLoading={resendState === "sending"}
                    clicked={resendVerification}
                  >
                    Send a new link
                  </Button>
                )}
              </div>
            ) : null}
          </div>
          <div className={styles.SignUp}>
            <h4>Don&#39;t have an account?</h4>
            <p>Register your account to see pricing and place orders</p>
            <Button
              btnType="Primary"
              clicked={handleSignUpBtn}
              /* style={{ width: "100px" }} */
            >
              Sign Up
            </Button>
          </div>
        </div>
        {error ? <ErrorMessages error={error} /> : null}
      </Modal>
    </div>
  );
};

export default SignInForm;
