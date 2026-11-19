"use client";
import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { LuPackage } from "react-icons/lu";
import axios from "../../axios";

import { openProductEnquiryModal } from "@/redux/features/ProductEnquiry/ProductEnquirySlice";

import styles from "./ProductEnquiryForm.module.css";

import Modal from "../Modal/Modal";
import FormikControl from "../FormikControl/FormikControl";
import Button from "../Button/Button";
import ErrorMessages from "@/components/ErrorMessages/ErrorMessages";

// Matches the API's rules (and the product_enquires columns)
const SMALLINT_MAX = 32767;
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const FILE_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "docx"];

const extensionOf = (fileName = "") =>
  fileName.includes(".") ? fileName.split(".").pop().toLowerCase() : "";

// "" from an empty number field should read as "required", not "not a number"
const emptyToUndefined = (value, originalValue) =>
  originalValue === "" ? undefined : value;

const wholeNumber = (label, unitHint) =>
  Yup.number()
    .transform(emptyToUndefined)
    .typeError(`Enter a whole number${unitHint}`)
    .required(`${label} is required`)
    .integer(`Enter a whole number${unitHint}`)
    .min(1, "Must be at least 1")
    .max(SMALLINT_MAX, `Must be ${SMALLINT_MAX.toLocaleString()} or less`);

const validationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Ingredient name is required")
    .max(100, "Maximum 100 characters"),
  description: Yup.string()
    .trim()
    .required("Description is required")
    .max(5000, "Maximum 5,000 characters"),
  qty: wholeNumber("Quantity", ""),
  package_type: Yup.string().required("Package type is required"),
  package_size: wholeNumber("Package size", " of kg"),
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

const packageTypeOptions = [
  { value: "1", label: "HDPE Drum" },
  { value: "2", label: "Carton Box" },
];

const ProductEnquiryForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [reference, setReference] = useState(null);
  const [error, setError] = useState(null);
  const [formId, setFormId] = useState(1);

  const { showProductEnquiryModal, product } = useSelector(
    (state) => state.productEnquiry
  );
  const dispatch = useDispatch();

  const initialValues = {
    name: product ? product.name : "",
    description: "",
    qty: "",
    package_type: "",
    package_size: "",
    document: "",
  };

  const onSubmit = (values) => {
    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    if (product) {
      formData.append("product_id", product.id);
    }
    formData.append("name", values.name.trim());
    formData.append("description", values.description.trim());
    formData.append("qty", values.qty);
    formData.append("package_type", values.package_type);
    formData.append("package_size", values.package_size);
    // The attachment is optional: only send it when a file was chosen
    if (values.document instanceof File) {
      formData.append("document", values.document);
    }

    axios
      .post("/product-enquires", formData)
      .then((response) => {
        setReference(response.data.id || null);
        setSuccess(true);
        setFormId((id) => id + 1);
      })
      .catch((err) => {
        if (err.response?.status === 401) {
          setError({
            message:
              "Your session has expired. Please sign in again to send your enquiry.",
          });
        } else if (err.response?.data?.message) {
          setError(err.response.data);
        } else {
          setError({
            message: "We couldn't send your enquiry. Please try again.",
          });
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const closeModal = () => {
    dispatch(openProductEnquiryModal(false));
    setFormId((id) => id + 1);
    setSuccess(false);
    setReference(null);
    setError(null);
  };

  return (
    <div className={styles.ProductEnquiryForm}>
      <Modal
        show={showProductEnquiryModal}
        modalClosed={closeModal}
        width="800px"
        title="Product Enquiry"
      >
        <div className={styles.Content}>
          {!success ? (
            <>
              {product ? (
                <div className={styles.ProductBanner}>
                  <LuPackage aria-hidden="true" />
                  <div>
                    <span>Enquiry about</span>
                    <strong>{product.name}</strong>
                  </div>
                  {product.code ? <em>{product.code}</em> : null}
                </div>
              ) : null}

              <div className={["form-container", styles.FormContainer].join(" ")}>
                <Formik
                  key={`${formId}-${product ? product.id : "new"}`}
                  initialValues={initialValues}
                  validationSchema={validationSchema}
                  onSubmit={onSubmit}
                >
                  {({ setFieldValue }) => (
                    <Form>
                      <div className={["form-body", styles.FormBody].join(" ")}>
                        {/* Field order matters — the grid gives children 3
                            and 6 a full-width row (see the module CSS) */}
                        <FormikControl
                          control="input"
                          type="text"
                          label="Ingredient name *"
                          name="name"
                          maxLength="100"
                        />

                        <FormikControl
                          control="input"
                          type="number"
                          label="Quantity (number of packs) *"
                          name="qty"
                          min="1"
                          step="1"
                          inputMode="numeric"
                        />

                        <FormikControl
                          control="textarea"
                          label="Description *"
                          name="description"
                          maxLength="5000"
                          placeholder="Tell us about the ingredient, grade and intended application"
                        />

                        <FormikControl
                          control="select"
                          label="Package type *"
                          name="package_type"
                          options={packageTypeOptions}
                          setFieldValue={setFieldValue}
                        />

                        <FormikControl
                          control="input"
                          type="number"
                          label="Package size (kg) *"
                          name="package_size"
                          placeholder="e.g. 25"
                          min="1"
                          step="1"
                          inputMode="numeric"
                        />

                        <FormikControl
                          control="fileInput"
                          label="Document (optional)"
                          name="document"
                          accept=".pdf,.jpg,.jpeg,.png,.docx"
                          setFieldValue={setFieldValue}
                          fileFormats="PDF, JPG, PNG, DOCX"
                          maxFileSize="3MB"
                        />
                      </div>

                      <div className="form-actions">
                        <Button
                          btnType="Primary"
                          type="submit"
                          isLoading={isLoading}
                          style={{ minWidth: "140px" }}
                        >
                          Send enquiry
                        </Button>
                      </div>
                    </Form>
                  )}
                </Formik>
              </div>
            </>
          ) : (
            <div className={styles.SuccessMsg}>
              <p>
                Thanks — we&apos;ve received your enquiry
                {reference ? ` (reference #${reference})` : ""}. Our sourcing
                team will get back to you within one business day, and
                we&apos;ve emailed you a copy.
              </p>
              <div className={styles.ContinueBtn}>
                <Button btnType="Primary" type="button" clicked={closeModal}>
                  Done
                </Button>
              </div>
            </div>
          )}
        </div>
        {error ? <ErrorMessages error={error} /> : null}
      </Modal>
    </div>
  );
};

export default ProductEnquiryForm;
