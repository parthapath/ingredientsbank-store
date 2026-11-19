"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "../../axios";
import Cookies from "js-cookie";
import {
  MdOutlineKeyboardArrowDown,
  MdOutlineKeyboardArrowUp,
} from "react-icons/md";
import Image from "next/image";

import useOutsideClick from "@/utils/OutsideClick.util";
import { useAuth } from "@/hooks/useAuth";
import { readRegion } from "@/utils/region";

import styles from "./RegionSelector.module.css";

const RegionSelector = () => {
  const [showRegionSelector, setShowRegionSelector] = useState(false);
  const [regions, setRegions] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [success, setSuccess] = useState([]);
  const [error, setError] = useState([]);
  //const [country, setCountry] = useState(null);
  const refRegionMenu = useRef(null);

  const isAuthenticated = useAuth();

  const fetchData = useCallback(async () => {
    axios
      .get("/regions")
      .then((response) => {
        setRegions(response.data);
        // Signed in: the region saved on the account. Without one (or when
        // signed out): the region picked earlier, else the first region.
        const saved = isAuthenticated
          ? response.data.find((region) => region.selected_region)
          : null;
        const defaultRegion = saved || readRegion() || response.data[0];
        if (isAuthenticated && defaultRegion) {
          Cookies.set("region", JSON.stringify(defaultRegion));
        }
        setSelectedRegion(defaultRegion);
      })
      .catch((error) => {
        setError(error.response ? error.response.data : error.message);
      });
  }, []);

  /* const getGeoInfo = () => {
    axios
      .get("https://ipapi.co/json/")
      .then((response) => {
        let data = response.data;
        setCountry(data.country_name);
      })
      .catch((error) => {
        console.log(error);
      });
  }; */

  useEffect(() => {
    //getGeoInfo();
    fetchData();
  }, [fetchData]);

  const styleRegionMenu = {
    opacity: showRegionSelector ? "1" : "0",
    visibility: showRegionSelector ? "visible" : "hidden",
    transform: showRegionSelector ? "translateY(0)" : "translateY(-6px)",
  };

  const handleRegionSelector = () => {
    setShowRegionSelector(!showRegionSelector);
  };

  const hideRegionSelector = () => {
    setShowRegionSelector(false);
  };

  useOutsideClick(refRegionMenu, hideRegionSelector);

  const handleSelectRegion = (val) => {
    setSelectedRegion(val);
    setShowRegionSelector(false);
    Cookies.set("region", JSON.stringify(val));

    if (isAuthenticated) {
      const values = {
        region_id: val.id,
      };

      axios
        .put("/users/set-region", values)
        .then(() => {
          setSuccess(true);
          window.location.reload();
        })
        .catch((error) => {
          setError(error.response.data);
        });
    } else {
      window.location.reload();
    }
  };

  return (
    <div className={styles.RegionSelectorWrapper}>
      {selectedRegion ? (
        <div className={styles.RegionSelector} ref={refRegionMenu}>
          <button
            type="button"
            className={[
              styles.Selector,
              showRegionSelector ? styles["Active"] : "",
            ].join(" ")}
            onClick={() => handleRegionSelector()}
            aria-expanded={showRegionSelector}
            aria-label={`Shipping region: ${selectedRegion.name}`}
          >
            <span className={styles.ShipTo}>Ship to</span>
            <span className={styles.Flag}>
              <Image
                src={selectedRegion.icon}
                width={22}
                height={22}
                alt=""
                loading="lazy"
              />
            </span>
            <span className={styles.RegionName}>{selectedRegion.name}</span>
            <span className={styles.Currency}>
              <span className={styles.CurrencyName}>
                {selectedRegion.currency}
              </span>
            </span>
            <span className={styles.Indicator}>
              {!showRegionSelector ? (
                <MdOutlineKeyboardArrowDown />
              ) : (
                <MdOutlineKeyboardArrowUp />
              )}
            </span>
          </button>
          <div className={styles.Regions} style={styleRegionMenu}>
            {regions.length
              ? regions.map((item, i) => {
                  if (item.id !== selectedRegion.id) {
                    return (
                      <button
                        type="button"
                        className={styles.Region}
                        onClick={() => handleSelectRegion(item)}
                        key={i}
                      >
                        <span className={styles.RegionName}>
                          <span className={styles.Flag}>
                            <Image
                              src={item.icon}
                              width={22}
                              height={22}
                              alt=""
                              loading="lazy"
                            />
                          </span>
                          <span className={styles.Name}>{item.name}</span>
                        </span>
                        <span className={styles.CurrencyName}>
                          {item.currency}
                        </span>
                      </button>
                    );
                  }
                })
              : null}
          </div>
        </div>
      ) : null}
      {showRegionSelector ? <div className={styles.Overlay}></div> : null}
    </div>
  );
};

export default RegionSelector;
