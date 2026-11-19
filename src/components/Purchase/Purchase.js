"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { LuMinus, LuPlus, LuShoppingCart } from "react-icons/lu";
import axios from "../../axios";
import { readRegion } from "@/utils/region";

import styles from "./Purchase.module.css";
import Modal from "../Modal/Modal";

// Below this many packs, the stock left is shown
const LOW_STOCK = 10;

const money = (value) =>
  Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/*
 * Pack size, price, quantity and Buy Now for signed-in customers.
 * Prices come in quantity tiers: each tier applies up to its quantity of
 * packs, and the last one to anything above.
 */
const Purchase = (props) => {
  const [sizes, setSizes] = useState([]);
  const [selectedSize, setSelectedSize] = useState(null);
  const [pricings, setPricings] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [lowStock, setLowStock] = useState(false);
  const [noQty, setNoQty] = useState(false);
  const [showPricings, setShowPricings] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const router = useRouter();

  const region = readRegion();
  const regionId = region ? region.id : 5;

  const fetchPricings = useCallback(
    (id) => {
      setPricings([]);
      axios
        .get(`/products/${props.id}/prices?size=${id}&region=${regionId}`)
        .then((response) => {
          setPricings(response.data);
        })
        .catch((error) => {
          console.error("Error fetching prices:", error.response?.data || error.message);
          setLoadError(true);
        });
    },
    [props.id, regionId]
  );

  useEffect(() => {
    axios
      .get(`/products/${props.id}/sizes?region=${regionId}`)
      .then((response) => {
        if (response.data.length) {
          setSizes(response.data);
          setSelectedSize(response.data[0]);
          fetchPricings(response.data[0].id);
        }
      })
      .catch((error) => {
        console.error("Error fetching sizes:", error.response?.data || error.message);
        setLoadError(true);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [props.id, regionId, fetchPricings]);

  const findPricingTier = (selectedQuantity) => {
    const packs = parseInt(selectedQuantity);
    if (packs < parseInt(pricings[0].quantity)) {
      return pricings[0];
    }
    for (let i = 0; i < pricings.length; i++) {
      if (packs <= parseInt(pricings[i].quantity)) {
        return pricings[i];
      }
    }
    return pricings[pricings.length - 1];
  };

  // "1–10", "11–50", "51+": which quantities each tier covers
  const tierLabel = (i) => {
    const from = i === 0 ? 1 : parseInt(pricings[i - 1].quantity) + 1;
    const to = parseInt(pricings[i].quantity);
    if (i === pricings.length - 1 && pricings.length > 1) {
      return `${from}+`;
    }
    return from >= to ? `${to}` : `${from}–${to}`;
  };

  const handleSizeSelect = (size) => {
    if (selectedSize && size.id === selectedSize.id) {
      return;
    }
    setSelectedSize(size);
    setQuantity(1);
    setLowStock(false);
    setNoQty(false);
    fetchPricings(size.id);
  };

  const updateQuantity = (value) => {
    const digits = String(value).replace(/\D/g, "");
    if (digits === "") {
      setQuantity(""); // let them clear the box and type a new number
      return;
    }
    const packs = parseInt(digits, 10);
    if (packs > selectedSize.stock) {
      setQuantity(selectedSize.stock);
      setLowStock(true);
      return;
    }
    setLowStock(false);
    setQuantity(packs);
    if (packs > 0) {
      setNoQty(false);
    }
  };

  const tier = pricings.length ? findPricingTier(quantity || 1) : null;
  const price = tier ? parseFloat(tier.price) : null;
  const currency = pricings.length ? pricings[0].currency : "";
  const weight = selectedSize ? parseFloat(selectedSize.weight) : 0;
  const packs = parseInt(quantity) || 0;

  const handleCheckout = () => {
    if (packs > 0 && price !== null) {
      const cart = {
        product_id: props.id,
        product_name: props.name,
        product_alternate_name: props.alternateName,
        quantity: packs,
        size_id: selectedSize.id,
        size_name: selectedSize.name,
        weight: selectedSize.weight,
        price: price,
      };
      localStorage.setItem("cart", JSON.stringify(cart));
      router.push("/checkout");
    } else {
      setNoQty(true);
    }
  };

  if (isLoading) {
    return <p className={styles.Muted}>Loading prices…</p>;
  }

  if (loadError && !sizes.length) {
    return (
      <p className={styles.Muted}>
        Prices couldn&apos;t be loaded just now. Please refresh the page.
      </p>
    );
  }

  if (!sizes.length) {
    return (
      <p className={styles.Unavailable}>
        Not in stock for online orders right now. Use <strong>Request Quote</strong>{" "}
        below and we&apos;ll come back with availability and price.
      </p>
    );
  }

  return (
    <div className={styles.Purchase}>
      <div className={styles.TopRow}>
        <div className={styles.Sizes} role="radiogroup" aria-label="Pack size">
          {sizes.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selectedSize.id === item.id}
              className={[
                styles.Size,
                selectedSize.id === item.id ? styles.Active : null,
              ].join(" ")}
              onClick={() => handleSizeSelect(item)}
            >
              {item.name}
            </button>
          ))}
        </div>
        {selectedSize.sku ? (
          <span className={styles.Sku}>SKU {selectedSize.sku}</span>
        ) : null}
      </div>

      <div className={styles.OrderRow}>
        <div className={styles.PriceBlock}>
          <div className={styles.Price}>
            {price !== null ? (
              <>
                {currency} {money(price)}
                <span>/ kg</span>
              </>
            ) : (
              <span className={styles.PriceLoading}>Loading price…</span>
            )}
          </div>
          {price !== null && packs > 0 ? (
            <div className={styles.Total}>
              {packs} × {weight} kg · Total{" "}
              <strong>
                {currency} {money(price * packs * weight)}
              </strong>
            </div>
          ) : null}
        </div>

        <div className={styles.Controls}>
          <div className={styles.Stepper}>
            <button
              type="button"
              aria-label="One pack fewer"
              onClick={() => updateQuantity(Math.max(1, packs - 1))}
              disabled={packs <= 1}
            >
              <LuMinus aria-hidden="true" />
            </button>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Number of packs"
              value={quantity}
              onChange={(e) => updateQuantity(e.target.value)}
              onBlur={() => {
                if (!packs) {
                  updateQuantity(1);
                }
              }}
            />
            <button
              type="button"
              aria-label="One pack more"
              onClick={() => updateQuantity(packs + 1)}
              disabled={packs >= selectedSize.stock}
            >
              <LuPlus aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            className={["btn btn-primary", styles.BuyNow].join(" ")}
            onClick={handleCheckout}
            disabled={price === null}
          >
            <LuShoppingCart aria-hidden="true" />
            Buy Now
          </button>
        </div>
      </div>

      <div className={styles.Meta}>
        {selectedSize.stock < LOW_STOCK ? (
          <span className={styles.StockLow}>Only {selectedSize.stock} in stock</span>
        ) : (
          <span className={styles.StockOk}>In stock</span>
        )}
        {pricings.length > 1 ? (
          <button
            type="button"
            className={styles.PricingLink}
            onClick={() => setShowPricings(true)}
          >
            Volume pricing
          </button>
        ) : null}
      </div>

      {lowStock ? (
        <p className={styles.Error}>
          We have {selectedSize.stock} in stock, so that&apos;s the most you can
          order online. For more, use Request Quote.
        </p>
      ) : null}
      {noQty ? <p className={styles.Error}>Please choose how many packs you need.</p> : null}

      <Modal
        portal
        show={showPricings}
        modalClosed={() => setShowPricings(false)}
        width="520px"
        title={`Volume pricing · ${selectedSize.name}`}
      >
        <table className={styles.PricingsTable}>
          <thead>
            <tr>
              <th>Packs</th>
              <th>Price per kg</th>
            </tr>
          </thead>
          <tbody>
            {pricings.map((item, i) => (
              <tr key={item.id || i} className={tier === item ? styles.CurrentTier : null}>
                <td>{tierLabel(i)}</td>
                <td>
                  {item.currency} {money(item.price)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Modal>
    </div>
  );
};

export default Purchase;
