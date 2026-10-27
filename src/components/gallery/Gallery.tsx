import React from "react";
import { useTranslations } from "next-intl";
import TourGallery from "@/components/tour/TourGallery";
import { slides } from "./data";
import SeaDecor from "@/components/decor/SeaDecor";
import styles from "./styles.module.scss";

const Gallery = () => {
  const t = useTranslations("gallery");
  return (
    <section
      className={`${styles.section} has-decor`}
      aria-labelledby="gallery-title"
    >
      <SeaDecor preset="a" />
      <div className="container">
        <h2 className={`${styles.title} section-title`} id="gallery-title">
          {t("image_gallery")}
        </h2>
        <TourGallery images={slides.map((s) => s.src)} alt="Boatrips Lagos" />
      </div>
    </section>
  );
};

export default Gallery;
