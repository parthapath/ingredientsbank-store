"use client";
import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import Image from "next/image";
import axios from "../../axios";
import { useErrorBoundary, ErrorBoundary } from "react-error-boundary";

import "./MainSlider.css";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const Slides = () => {
  const [slides, setSlides] = useState([]);

  const { showBoundary } = useErrorBoundary();

  useEffect(() => {
    const fetchData = async () => {
      await axios
        .get("/slides")
        .then((response) => {
          setSlides(response.data);
        })
        .catch(() => {
          showBoundary("Failed to fetch slides");
        });
    };

    fetchData();
  }, []);

  if (!slides.length) return null;

  return (
    <>
      {slides.length ? (
        <Swiper
          navigation={true}
          autoplay={{
            delay: 5000,
            disableOnInteraction: false,
          }}
          pagination={{
            clickable: true,
          }}
          modules={[Autoplay, Navigation, Pagination]}
          className="SwiperSlider"
        >
          {slides.map((item, i) => {
            return (
              <SwiperSlide key={i}>
                {item.mobile_image ? (
                  <picture>
                    <source
                      media="(max-width: 768px)"
                      srcSet={item.mobile_image}
                    />
                    <img src={item.image} alt={item.title} loading="lazy" />
                  </picture>
                ) : (
                  <img src={item.image} alt={item.title} loading="lazy" />
                )}
              </SwiperSlide>
            );
          })}
        </Swiper>
      ) : null}
    </>
  );
};

const MainSlider = () => {
  return (
    <ErrorBoundary>
      <Slides />
    </ErrorBoundary>
  );
};

export default MainSlider;
