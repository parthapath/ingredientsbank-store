"use client";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Scrollbars } from "react-custom-scrollbars-2";
import { IoCloseOutline } from "react-icons/io5";

import styles from "./Modal.module.css";

import Backdrop from "../Backdrop/Backdrop";

/*
 * portal: render the pop-up and its overlay at the end of <body>. Use it for
 * pop-ups opened from inside page content, where an animated (transformed)
 * ancestor would otherwise confine the "full-screen" overlay to its own box.
 */
const Modal = (props) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const style = {
    transform: props.show ? "translateY(0)" : "translateY(-230%)",
    opacity: props.show ? "1" : "0",
    maxWidth: props.width ? props.width : "475px",
  };

  const body = props.scroll ? (
    <Scrollbars autoHeight autoHeightMin={500} autoHeightMax={700} autoHide>
      {props.children}
    </Scrollbars>
  ) : (
    props.children
  );

  const content = (
    <React.Fragment>
      <Backdrop
        show={props.show}
        clicked={!props.isLoading ? props.modalClosed : null}
      />
      <div className={[styles.Modal, props.className].join(" ")} style={style}>
        <div className={styles.ModalHeader}>
          <div className={styles.Title}>{props.title}</div>
          <div
            className={styles.CloseBtn}
            onClick={!props.isLoading ? props.modalClosed : null}
          >
            <IoCloseOutline />
          </div>
        </div>
        <div className={styles.ModalBody}>{body}</div>
      </div>
    </React.Fragment>
  );

  if (props.portal) {
    // <body> only exists in the browser; server and first render show nothing
    return mounted ? createPortal(content, document.body) : null;
  }
  return content;
};

export default Modal;
