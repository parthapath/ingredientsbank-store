"use client";
import React, { useRef, useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import axios from "../../axios";
import ReCAPTCHA from "react-google-recaptcha";
import Image from "next/image";

import styles from "./page.module.css";

import FormikControl from "@/components/FormikControl/FormikControl";
import Button from "@/components/Button/Button";
import ErrorMessages from "@/components/ErrorMessages/ErrorMessages";

const SEND_FAILED =
  "We couldn't send your message just now. Please try again, or email us at support@ingredientsbank.com.";
const CAPTCHA_REQUIRED = "Please tick the “I'm not a robot” box.";

const ContactUs = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [formId, setFormId] = useState(1);
  const [captchaValue, setCaptchaValue] = useState(null);
  const recaptchaRef = useRef(null);

  const initialValues = {
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  };

  // Limits match the API's
  const validationSchema = Yup.object({
    name: Yup.string()
      .trim()
      .required("Name is required")
      .max(100, "Maximum 100 characters")
      // Letters in any language, plus the punctuation real names use (O'Brien, Jean-Luc)
      .matches(
        /^[\p{L}\p{M}\s.'’-]+$/u,
        "Use letters, spaces, hyphens and apostrophes only"
      ),
    email: Yup.string()
      .trim()
      .required("Email is required")
      .max(254, "Maximum 254 characters")
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Enter a valid email address"),
    phone: Yup.string().trim().max(30, "Maximum 30 characters"),
    subject: Yup.string()
      .trim()
      .required("Subject is required")
      .max(200, "Maximum 200 characters"),
    message: Yup.string()
      .trim()
      .required("Message is required")
      .max(5000, "Maximum 5,000 characters"),
  });

  // A reCAPTCHA answer works once, so a failed attempt needs a fresh one
  const resetCaptcha = () => {
    recaptchaRef.current?.reset();
    setCaptchaValue(null);
  };

  const onSubmit = (values) => {
    if (!captchaValue) {
      setError({ message: CAPTCHA_REQUIRED });
      return;
    }

    const formValues = {
      ...values,
      captcha: captchaValue,
    };
    setIsLoading(true);
    setError(null);
    axios
      .post(`/contact`, formValues)
      .then(() => {
        setSuccess(true);
        setFormId(formId + 1);
        window.scrollTo(0, 0);
      })
      .catch((error) => {
        const response = error.response;
        // 4xx explains what to fix; anything else means the message didn't go
        if (response && response.status < 500 && response.data?.message) {
          setError(response.data);
        } else {
          setError({ message: SEND_FAILED });
        }
        resetCaptcha();
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  // Called with null when an answer expires
  const onCaptchaChange = (value) => {
    setCaptchaValue(value);
    if (value) {
      setError((current) =>
        current?.message === CAPTCHA_REQUIRED ? null : current
      );
    }
  };

  return (
    <>
      <title>Contact us | Ingredients Bank</title>
      <div className={["page-wrapper", styles.ContactUs].join(" ")}>
        <div className="container">
          <span className="eyebrow">Talk to us</span>
          <h1>Contact us</h1>
          <p>
            Distribution centres in four regions and a technical team that
            answers specification questions — tell us what you need and we will
            come back with availability and a landed price.
          </p>
          <div className={styles.Content}>
            <div className={styles.ContentLeft}>
              {/* <div className={styles.Contact}>
                <Image
                  src="/assets/imgs/india.png"
                  width={50}
                  height={25}
                  alt="India"
                  loading="lazy"
                />
                <h3>India</h3>
                <h4>Novel Nutrientss Private Limited</h4>
                <p>
                  #9E/17, Peenya Industrial Area, 2nd Phase, Chokkasandra,
                  Bengaluru - 560058
                </p>
                <p>
                  <strong>Phone:</strong> +91 80 2325 3578, +91 96201 77557
                </p>
                <p>
                  <strong>Email:</strong> mail@novelnutrient.com
                </p>
              </div> */}
              <div className={styles.Contact}>
                <Image
                  src="/assets/imgs/uk.png"
                  width={50}
                  height={25}
                  alt="United Kingdom"
                  loading="lazy"
                />
                <h3>United Kingdom</h3>
                <h4>Novel Nutrientss Limited</h4>
                <p>
                  5 Churchill Court, Ground Floor, 58 Station Road, North
                  Harrow, Middlesex, HA2 7SA
                </p>
              </div>
              <div className={styles.Contact}>
                <Image
                  src="/assets/imgs/usa.png"
                  width={50}
                  height={25}
                  alt="United States of America"
                  loading="lazy"
                />
                <h3>United States of America</h3>
                <h4>California</h4>
                <p>#15910, Euclid Ave, Chino, CA 91708</p>

                <h4>New Jersey</h4>
                <p>#230 Mill Road, Edison, NJ 08817</p>
              </div>
              <div className={styles.Contact}>
                <Image
                  src="/assets/imgs/uae.png"
                  width={50}
                  height={25}
                  alt="United Arab Emirates"
                  loading="lazy"
                />
                <h3>United Arab Emirates</h3>
                <h4>Novel Bioscience FZCO</h4>
                <p>
                  Warehouse CB-02, Street 418 Near Roundabout 8, Jafza Dubai
                  United Arab Emirates.
                </p>
              </div>
            </div>
            <div className={styles.ContentRight}>
              <h2>Write to us</h2>
              <p className="muted">
                We reply to every enquiry within one business day.
              </p>
              {success ? (
                <div className={styles.Notes}>
                  <p>
                    Your message has been successfully sent. We will get back to
                    you soon. Thanks...
                  </p>
                </div>
              ) : (
                <div
                  className={[
                    "form-container w100",
                    styles.SignUpFormWrapper,
                  ].join(" ")}
                >
                  <Formik
                    key={formId}
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={onSubmit}
                  >
                    {({ isSubmitting }) => (
                      <Form>
                        <div
                          className={["form-body", styles.FormBody].join(" ")}
                        >
                          <FormikControl
                            control="input"
                            type="text"
                            label="Your Name *"
                            name="name"
                          />

                          <FormikControl
                            control="input"
                            type="text"
                            label="Email Address *"
                            name="email"
                          />

                          <FormikControl
                            control="input"
                            type="text"
                            label="Phone Number"
                            name="phone"
                          />

                          <FormikControl
                            control="input"
                            type="text"
                            label="Subject *"
                            name="subject"
                          />

                          <FormikControl
                            control="textarea"
                            label="Message *"
                            name="message"
                          />
                        </div>

                        <div
                          className={["form-actions", styles.FormActions].join(
                            " "
                          )}
                        >
                          <div className={styles.Recaptcha}>
                            <ReCAPTCHA
                              ref={recaptchaRef}
                              sitekey="6Lcrt_kpAAAAAL5xSRrh5hvAUwKUUTi6fdQhTFK9"
                              onChange={onCaptchaChange}
                            />
                          </div>
                          <Button
                            btnType="Primary"
                            type="submit"
                            disabled={isSubmitting}
                            isLoading={isLoading}
                            style={{ width: "120px", height: "50px" }}
                          >
                            Submit
                          </Button>
                        </div>
                        {error ? <ErrorMessages error={error} /> : null}
                      </Form>
                    )}
                  </Formik>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactUs;
