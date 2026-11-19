"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { LuFlaskConical } from "react-icons/lu";
import axios from "../../axios";

import styles from "../RequestForm/RequestForm.module.css";

import Modal from "../Modal/Modal";
import FormikControl from "../FormikControl/FormikControl";
import Button from "../Button/Button";
import ErrorMessages from "@/components/ErrorMessages/ErrorMessages";
import {
  SAMPLE_SIZE_OPTIONS,
  PROJECT_STAGE_OPTIONS,
  currentRegion,
  requestErrorMessage,
} from "@/utils/requests";

// Limits match the API's
const validationSchema = Yup.object({
  sample_grams: Yup.string().required("Choose a sample size"),
  address_id: Yup.string().required("Choose a delivery address"),
  application: Yup.string()
    .trim()
    .required("Tell us what you'll use the sample for")
    .max(255, "Maximum 255 characters"),
  project_stage: Yup.string().required("Choose your project stage"),
  courier_account: Yup.string().trim().max(100, "Maximum 100 characters"),
  notes: Yup.string().trim().max(2000, "Maximum 2,000 characters"),
});

const addressLabel = (item) =>
  [
    item.contact_name,
    item.address.street_address_1,
    item.address.city,
    item.address.country,
  ]
    .filter(Boolean)
    .join(", ");

/*
 * Pop-up form for a sample of one product. The product comes from the page;
 * the delivery address is one of the customer's saved addresses.
 */
const SampleRequestForm = ({ show, product, onClose }) => {
  const [addresses, setAddresses] = useState(null); // null while loading
  const [loadError, setLoadError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reference, setReference] = useState(null);
  const [formId, setFormId] = useState(1);

  useEffect(() => {
    if (!show) {
      return;
    }
    setAddresses(null);
    setLoadError(null);
    axios
      .get("/addressess")
      .then((response) => {
        setAddresses(Array.isArray(response.data) ? response.data : []);
      })
      .catch((err) => {
        setLoadError(
          requestErrorMessage(
            err,
            "We couldn't load your saved addresses. Please try again."
          )
        );
      });
  }, [show]);

  const close = () => {
    onClose();
    setReference(null);
    setError(null);
    setFormId((id) => id + 1);
  };

  const onSubmit = (values) => {
    setIsLoading(true);
    setError(null);
    axios
      .post("/sample-requests", {
        product_id: product.id,
        region_id: currentRegion().id,
        sample_grams: values.sample_grams,
        address_id: values.address_id,
        application: values.application.trim(),
        project_stage: values.project_stage,
        courier_account: values.courier_account.trim(),
        notes: values.notes.trim(),
      })
      .then((response) => {
        setReference(response.data.reference);
      })
      .catch((err) => {
        setError({
          message: requestErrorMessage(
            err,
            "We couldn't send your request. Please try again."
          ),
        });
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const addressOptions = (addresses || []).map((item) => ({
    value: String(item.id),
    label: addressLabel(item),
  }));
  const defaultAddress = (addresses || []).find(
    (item) => item.default_address && item.default_address.id === 1
  );

  let body = null;
  if (reference) {
    body = (
      <div className={styles.Success}>
        <p>
          Thanks — we&apos;ve received your sample request{" "}
          <strong>{reference}</strong>. We&apos;ll review it within one business
          day and email you at each step.
        </p>
        <div className={styles.SuccessActions}>
          <Link href="/requests" className="btn btn-primary" onClick={close}>
            View my requests
          </Link>
          <Button btnType="Default" type="button" clicked={close}>
            Done
          </Button>
        </div>
      </div>
    );
  } else if (loadError) {
    body = (
      <div className={styles.Notice}>
        <p>{loadError}</p>
      </div>
    );
  } else if (addresses === null) {
    body = <p className={styles.Loading}>Loading your saved addresses…</p>;
  } else if (addresses.length === 0) {
    body = (
      <div className={styles.Notice}>
        <p>
          Add a delivery address to your account first, then come back to
          request a sample.
        </p>
        <Link href="/addressess" onClick={close}>
          Add an address
        </Link>
      </div>
    );
  } else {
    body = (
      <div className="form-container">
        <Formik
          key={`${formId}-${addresses.length}`}
          initialValues={{
            sample_grams: "",
            address_id: defaultAddress ? String(defaultAddress.id) : "",
            application: "",
            project_stage: "",
            courier_account: "",
            notes: "",
          }}
          validationSchema={validationSchema}
          onSubmit={onSubmit}
        >
          {({ setFieldValue, values }) => (
            <Form>
              <div className="form-body">
                <FormikControl
                  control="select"
                  label="Sample size *"
                  name="sample_grams"
                  options={SAMPLE_SIZE_OPTIONS}
                  setFieldValue={setFieldValue}
                />

                <FormikControl
                  control="select"
                  label="Project stage *"
                  name="project_stage"
                  options={PROJECT_STAGE_OPTIONS}
                  setFieldValue={setFieldValue}
                />

                <div className={styles.Full}>
                  <FormikControl
                    control="select"
                    label="Deliver to *"
                    name="address_id"
                    options={addressOptions}
                    value={values.address_id}
                    setFieldValue={setFieldValue}
                  />
                </div>

                <div className={styles.Full}>
                  <FormikControl
                    control="input"
                    type="text"
                    label="Intended application *"
                    name="application"
                    maxLength="255"
                    placeholder="e.g. Sports nutrition powder, capsules, gummies"
                  />
                </div>

                <div className={styles.Full}>
                  <FormikControl
                    control="input"
                    type="text"
                    label="Ship on your courier account (optional)"
                    name="courier_account"
                    maxLength="100"
                    placeholder="e.g. DHL 123456789"
                  />
                </div>

                <div className={styles.Full}>
                  <FormikControl
                    control="textarea"
                    label="Notes (optional)"
                    name="notes"
                    maxLength="2000"
                    placeholder="Grade, specification or anything else we should know"
                  />
                </div>
              </div>

              <div className="form-actions">
                <Button
                  btnType="Primary"
                  type="submit"
                  isLoading={isLoading}
                  style={{ minWidth: "170px" }}
                >
                  Request sample
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    );
  }

  return (
    <Modal portal show={show} modalClosed={close} width="760px" title="Request a sample">
      <div className={styles.ProductBanner}>
        <LuFlaskConical aria-hidden="true" />
        <div>
          <span>Sample of</span>
          <strong>{product.name}</strong>
        </div>
        {product.code ? <em>{product.code}</em> : null}
      </div>
      {body}
      {error ? <ErrorMessages error={error} /> : null}
    </Modal>
  );
};

export default SampleRequestForm;
