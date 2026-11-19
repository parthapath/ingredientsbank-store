"use client";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import moment from "moment";
import { LuDownload, LuFileText, LuFlaskConical } from "react-icons/lu";
import axios from "../../axios";

import styles from "./page.module.css";

import SideMenu from "@/components/SideMenu/SideMenu";
import DialogBox from "@/components/DialogBox/DialogBox";
import ErrorMessages from "@/components/ErrorMessages/ErrorMessages";
import { currentRegion, requestErrorMessage } from "@/utils/requests";

// Status colour: waiting on us, in progress, done/ready, or closed
const TONES = {
  sample: { 1: "Waiting", 2: "Progress", 3: "Progress", 4: "Done", 5: "Closed", 6: "Closed" },
  quote: { 1: "Waiting", 2: "Progress", 3: "Done", 4: "Done", 5: "Closed", 6: "Closed", 7: "Closed" },
};

const day = (date) => (date ? moment(date).format("DD MMM YYYY") : null);

// Facts with no value are left out
const Facts = ({ items }) => (
  <dl className={styles.Facts}>
    {items
      .filter((item) => item.value)
      .map((item) => (
        <div key={item.label} className={item.wide ? styles.Wide : null}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
  </dl>
);

const RequestCard = ({ type, item, regionId, onCancel }) => (
  <article className={styles.Request}>
    <header className={styles.RequestHead}>
      <div>
        <span className={styles.Reference}>{item.reference}</span>
        <span className={styles.Date}>Requested {day(item.created_at)}</span>
      </div>
      <span className={[styles.Status, styles[TONES[type][item.status.id]]].join(" ")}>
        {item.status.name}
      </span>
    </header>

    <Link
      href={`/products/${item.product.id}?region=${regionId}`}
      className={styles.Product}
    >
      {item.product.name}
      {item.product.code ? <em>{item.product.code}</em> : null}
    </Link>

    {type === "sample" ? (
      <Facts
        items={[
          { label: "Sample size", value: item.sample_size },
          { label: "Project stage", value: item.project_stage },
          { label: "Intended application", value: item.application, wide: true },
          { label: "Deliver to", value: item.deliver_to, wide: true },
          { label: "Your courier account", value: item.courier_account },
          { label: "Courier", value: item.courier },
          { label: "Tracking number", value: item.tracking_no },
          { label: "Your notes", value: item.notes, wide: true },
        ]}
      />
    ) : (
      <>
        <Facts
          items={[
            { label: "Quantity", value: item.quantity },
            { label: "Pack size", value: item.pack_size },
            { label: "How often", value: item.frequency },
            { label: "Deliver to", value: item.destination_country },
            { label: "Needed by", value: day(item.needed_by) },
            { label: "Your target price", value: item.target_price },
            { label: "Your notes", value: item.notes, wide: true },
          ]}
        />
        {item.quoted_price ? (
          <div className={styles.Quote}>
            <div>
              <span>Our quote</span>
              <strong>{item.quoted_price}</strong>
              <p>
                {item.quoted_total} for {item.quantity}
                {item.valid_until ? ` · valid until ${day(item.valid_until)}` : ""}
              </p>
            </div>
            {item.has_quote_document ? (
              <a href={`/api/quotes/${item.id}`} className="btn btn-ghost btn-sm">
                <LuDownload aria-hidden="true" />
                Download quote (PDF)
              </a>
            ) : null}
          </div>
        ) : null}
      </>
    )}

    {item.status_note ? (
      <p className={styles.Note}>
        <strong>Note from our team:</strong> {item.status_note}
      </p>
    ) : null}

    {item.can_cancel ? (
      <div className={styles.Actions}>
        <button type="button" className={styles.Cancel} onClick={() => onCancel(type, item)}>
          Cancel request
        </button>
      </div>
    ) : null}
  </article>
);

const Empty = ({ type }) => (
  <div className={styles.Empty}>
    {type === "sample" ? <LuFlaskConical aria-hidden="true" /> : <LuFileText aria-hidden="true" />}
    <p>
      {type === "sample"
        ? "You haven't requested any samples yet."
        : "You haven't requested any quotes yet."}
    </p>
    <span>
      Use the <strong>Request {type === "sample" ? "Sample" : "Quote"}</strong> button on
      any product page.
    </span>
    <Link href="/products?categories=" className="btn btn-ghost btn-sm">
      Browse ingredients
    </Link>
  </div>
);

const MyRequests = () => {
  const [tab, setTab] = useState("quote");
  const [samples, setSamples] = useState(null); // null while loading
  const [quotes, setQuotes] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [pendingCancel, setPendingCancel] = useState(null); // { type, item }
  const [regionId, setRegionId] = useState(null);

  const fetchRequests = useCallback(() => {
    Promise.all([axios.get("/sample-requests"), axios.get("/quote-requests")])
      .then(([sampleResponse, quoteResponse]) => {
        setSamples(sampleResponse.data);
        setQuotes(quoteResponse.data);
      })
      .catch((err) => {
        setSamples([]);
        setQuotes([]);
        setError({
          message: requestErrorMessage(err, "We couldn't load your requests. Please try again."),
        });
      });
  }, []);

  useEffect(() => {
    setRegionId(currentRegion().id);
    fetchRequests();
  }, [fetchRequests]);

  const confirmCancel = () => {
    const { type, item } = pendingCancel;
    setPendingCancel(null);
    setError(null);
    setNotice(null);
    axios
      .post(`/${type}-requests/${item.id}/cancel`)
      .then(() => {
        setNotice(`${item.reference} has been cancelled.`);
        fetchRequests();
      })
      .catch((err) => {
        setError({
          message: requestErrorMessage(err, "We couldn't cancel this request. Please try again."),
        });
        fetchRequests();
      });
  };

  const loading = samples === null || quotes === null;
  const list = tab === "sample" ? samples : quotes;

  return (
    <>
      <title>My Requests | Ingredients Bank</title>
      <div className={["page-wrapper", styles.RequestsWrapper].join(" ")}>
        <div className={["container", styles.Container].join(" ")}>
          <SideMenu />
          <div className={styles.Content}>
            <div className={styles.PageHeader}>
              <h1>My Requests</h1>
              <p>Samples and quotes you&apos;ve asked for, and where each one is.</p>
            </div>

            <div className={styles.Tabs} role="tablist">
              {[
                ["quote", "Quotes", quotes],
                ["sample", "Samples", samples],
              ].map(([key, label, items]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  className={tab === key ? styles.ActiveTab : null}
                  onClick={() => setTab(key)}
                >
                  {label}
                  {items ? <span>{items.length}</span> : null}
                </button>
              ))}
            </div>

            {notice ? <p className={styles.Notice}>{notice}</p> : null}
            {error ? <ErrorMessages error={error} /> : null}

            <div className={styles.List}>
              {loading ? (
                <p className={styles.Loading}>Loading your requests…</p>
              ) : list.length ? (
                list.map((item) => (
                  <RequestCard
                    key={item.id}
                    type={tab}
                    item={item}
                    regionId={regionId}
                    onCancel={(type, request) => setPendingCancel({ type, item: request })}
                  />
                ))
              ) : (
                <Empty type={tab} />
              )}
            </div>
          </div>
        </div>
      </div>
      <DialogBox
        show={Boolean(pendingCancel)}
        confirm={confirmCancel}
        cancel={() => setPendingCancel(null)}
        cancelLabel="Keep it"
        confirmLabel="Yes, cancel it"
        title="Cancel request"
        message={
          pendingCancel
            ? `Cancel ${pendingCancel.item.reference}? We'll stop working on it.`
            : ""
        }
      />
    </>
  );
};

export default MyRequests;
