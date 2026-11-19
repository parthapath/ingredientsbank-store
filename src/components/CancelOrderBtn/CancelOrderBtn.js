"use client";
import React, { useState } from "react";
import axios from "../../axios";

import Button from "@/components/Button/Button";
import DialogBox from "@/components/DialogBox/DialogBox";
import ErrorMessages from "@/components/ErrorMessages/ErrorMessages";

const CancelOrderBtn = (props) => {
  const [showDialogBox, setShowDialogBox] = useState(false);
  const [error, setError] = useState(null);

  const handleCancel = () => {
    setShowDialogBox(!showDialogBox);
  };

  const confirmCancel = () => {
    const values = {
      ref_id: props.refId,
    };
    setError(null);
    axios
      .post("/orders/cancel", values)
      .then(() => {
        setShowDialogBox(false);
        props.fetchOrder();
        props.setCancelSuccess(true);
      })
      .catch((error) => {
        setShowDialogBox(false);
        const response = error.response;
        let message =
          "We couldn't cancel your order just now. Please try again, or email us at support@ingredientsbank.com.";
        if (response?.status === 401) {
          message = "Your session has expired. Please sign in again to cancel this order.";
        } else if (response && response.status < 500 && response.data?.message) {
          message = response.data.message;
        }
        setError({ message });
      });
  };

  return (
    <>
      <Button btnType="Primary" clicked={handleCancel}>
        Cancel Order
      </Button>
      <DialogBox
        show={showDialogBox}
        confirm={confirmCancel}
        cancel={handleCancel}
        title="Cancel Order"
        message="Are you sure you want to cancel this Order?"
      />
      {error ? <ErrorMessages error={error} /> : null}
    </>
  );
};

export default CancelOrderBtn;
