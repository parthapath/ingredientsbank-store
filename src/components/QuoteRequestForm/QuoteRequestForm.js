"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { LuFileText } from "react-icons/lu";
import axios from "../../axios";

import styles from "../RequestForm/RequestForm.module.css";

import Modal from "../Modal/Modal";
import FormikControl from "../FormikControl/FormikControl";
import Button from "../Button/Button";
import ErrorMessages from "@/components/ErrorMessages/ErrorMessages";
import {
  FREQUENCY_OPTIONS,
  currentRegion,
  requestErrorMessage,
} from "@/utils/requests";

// Limits match the API's (DECIMAL(10,2) columns, 3 MB attachments)
const MAX_DECIMAL = 99999999.99;
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const FILE_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "docx"];
const NO_PREFERENCE = "none";

const extensionOf = (fileName = "") =>
  fileName.includes(".") ? fileName.split(".").pop().toLowerCase() : "";

// "" from an empty number field should read as "missing", not "not a number"
const emptyToUndefined = (value, originalValue) =>
  originalValue === "" ? undefined : value;

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
};

const validationSchema = Yup.object({
  quantity_kg: Yup.number()
    .transform(emptyToUndefined)
    .typeError("Enter the quantity in kg")
    .required("Quantity is required")
    .moreThan(0, "Must be more than 0")
    .max(MAX_DECIMAL, "For quantities this large, please contact us"),
  frequency: Yup.string().required("Choose how often you'll need it"),
  destination_country: Yup.string()
    .trim()
    .required("Tell us which country it should be delivered to")
    .max(100, "Maximum 100 characters"),
  needed_by: Yup.string().test(
    "notPast",
    "The date can't be in the past",
    (value) => !value || value >= todayISO()
  ),
  target_price: Yup.number()
    .transform(emptyToUndefined)
    .typeError("Enter a price")
    .min(0, "Can't be negative")
    .max(MAX_DECIMAL, "Enter a valid price"),
  notes: Yup.string().trim().max(2000, "Maximum 2,000 characters"),
  document: Yup.mixed()
    .test(
      "fileType",
      "Please attach a PDF, JPG, PNG or DOCX file",
      (file) => !file || FILE_EXTENSIONS.includes(extensionOf(file.name))
    )
    .test(
      "fileSize",
      "Attachments must be 3 MB or smaller",
      (file) => !file || file.size <= MAX_FILE_BYTES
    ),
});

/*
 * Pop-up form for a quote on one product. Pack sizes are the ones the page
 * shows for this product; "No preference" leaves the choice to the team.
 */
const QuoteRequestForm = ({ show, product, onClose }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reference, setReference] = useState(null);
  const [formId, setFormId] = useState(1);
  // Read from the cookie once open, so server and browser render the same
  const [region, setRegion] = useState({ id: null, currency: null });
  const [today, setToday] = useState("");

  useEffect(() => {
    if (show) {
      setRegion(currentRegion());
      setToday(todayISO());
    }
  }, [show]);

  const sizeOptions = [
    { value: NO_PREFERENCE, label: "No preference" },
    ...(product.pack_sizes || []).map((size) => ({
      value: String(size.id),
      label: size.name,
    })),
  ];

  const close = () => {
    onClose();
    setReference(null);
    setError(null);
    setFormId((id) => id + 1);
  };

  const onSubmit = (values) => {
    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("product_id", product.id);
    formData.append("region_id", region.id || currentRegion().id);
    if (values.size_id && values.size_id !== NO_PREFERENCE) {
      formData.append("size_id", values.size_id);
    }
    formData.append("quantity_kg", values.quantity_kg);
    formData.append("frequency", values.frequency);
    formData.append("destination_country", values.destination_country.trim());
    if (values.needed_by) {
      formData.append("needed_by", values.needed_by);
    }
    if (values.target_price !== "" && values.target_price !== undefined) {
      formData.append("target_price", values.target_price);
    }
    if (values.notes.trim()) {
      formData.append("notes", values.notes.trim());
    }
    // The attachment is optional: only send it when a file was chosen
    if (values.document instanceof File) {
      formData.append("document", values.document);
    }

    axios
      .post("/quote-requests", formData)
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

  return (
    <Modal portal show={show} modalClosed={close} width="800px" title="Request a quote">
      <div className={styles.ProductBanner}>
        <LuFileText aria-hidden="true" />
        <div>
          <span>Quote for</span>
          <strong>{product.name}</strong>
        </div>
        {product.code ? <em>{product.code}</em> : null}
      </div>

      {reference ? (
        <div className={styles.Success}>
          <p>
            Thanks — we&apos;ve received your quote request{" "}
            <strong>{reference}</strong>. We&apos;ll get back to you within one
            business day, and email you as soon as your quote is ready.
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
      ) : (
        <div className="form-container">
          <Formik
            key={formId}
            initialValues={{
              size_id: NO_PREFERENCE,
              quantity_kg: "",
              frequency: "",
              destination_country: "",
              needed_by: "",
              target_price: "",
              notes: "",
              document: "",
            }}
            validationSchema={validationSchema}
            onSubmit={onSubmit}
          >
            {({ setFieldValue, values }) => (
              <Form>
                <div className="form-body">
                  <FormikControl
                    control="input"
                    type="number"
                    label="Quantity (kg) *"
                    name="quantity_kg"
                    min="0.01"
                    step="any"
                    inputMode="decimal"
                    placeholder="e.g. 500"
                  />

                  <FormikControl
                    control="select"
                    label="Preferred pack size"
                    name="size_id"
                    options={sizeOptions}
                    value={values.size_id}
                    setFieldValue={setFieldValue}
                  />

                  <FormikControl
                    control="select"
                    label="How often *"
                    name="frequency"
                    options={FREQUENCY_OPTIONS}
                    setFieldValue={setFieldValue}
                  />

                  <FormikControl
                    control="input"
                    type="text"
                    label="Deliver to (country) *"
                    name="destination_country"
                    maxLength="100"
                    placeholder="e.g. United States"
                  />

                  <FormikControl
                    control="input"
                    type="date"
                    label="Needed by (optional)"
                    name="needed_by"
                    min={today || undefined}
                  />

                  <FormikControl
                    control="input"
                    type="number"
                    label={`Target price per kg${
                      region.currency ? ` (${region.currency})` : ""
                    } (optional)`}
                    name="target_price"
                    min="0"
                    step="any"
                    inputMode="decimal"
                  />

                  <div className={styles.Full}>
                    <FormikControl
                      control="textarea"
                      label="Notes (optional)"
                      name="notes"
                      maxLength="2000"
                      placeholder="Specification, certifications or packaging you need"
                    />
                  </div>

                  <div className={styles.Full}>
                    <FormikControl
                      control="fileInput"
                      label="Specification or document (optional)"
                      name="document"
                      accept=".pdf,.jpg,.jpeg,.png,.docx"
                      setFieldValue={setFieldValue}
                      fileFormats="PDF, JPG, PNG, DOCX"
                      maxFileSize="3MB"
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
                    Request quote
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      )}
      {error ? <ErrorMessages error={error} /> : null}
    </Modal>
  );
};

export default QuoteRequestForm;
