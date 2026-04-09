"use client";
/* eslint-disable react/require-default-props */
import React from "react";
import clsx from "clsx";

interface Props {
  variant?:
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "h5"
    | "h6"
    | "body-base"
    | "body-lg"
    | "body-sm"
    | "caption1"
    | "caption2"
    | "caption3"
    | "overline";
  children: React.ReactNode;
  className?: string;
  weight?:
    | "light"
    | "normal"
    | "bold"
    | "bolder"
    | "lighter"
    | "medium"
    | "semibold"
    | "extrabold"
    | "thin"
    | "black";
  theme?:
    | "primary"
    | "secondary"
    | "tertiary"
    | "quaternary"
    | "quinary"
    | "senary"
    | "septenary";
  component?:
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "h5"
    | "h6"
    | "p"
    | "span"
    | "div"
    | "section"
    | "article"
    | "header"
    | "footer"
    | "nav"
    | "aside"
    | "main"
    | "figure"
    | "figcaption"
    | "blockquote"
    | "pre"
    | "code";
}

export const Typography = ({
  variant = "h3",
  children,
  component: Component = "div",
  weight = "normal",
  theme = "primary",
  className = "",
}: Props) => {
  let variantStyle = "";
  switch (variant) {
    case "h1":
      variantStyle = "text-9xl";
      break;
    case "h2":
      variantStyle = "text-8xl";
      break;
    case "h3":
      variantStyle = "text-7xl";
      break;
    case "h4":  
      variantStyle = "text-6xl";
      break;
    case "h5":
      variantStyle = "text-5xl";
      break;
    case "h6":
      variantStyle = "text-4xl";
      break;
    case "body-lg":
      variantStyle = "text-lg";
      break;
    case "body-base":
      variantStyle = "text-base";
      break;
    case "body-sm":
      variantStyle = "text-sm";
      break;
    case "caption1":
      variantStyle = "text-xs";
      break;
    case "caption2":
      variantStyle = "text-xl";
      break;
    case "caption3":
      variantStyle = "text-sm uppercase tracking-wide";
      break;
    case "overline":
      variantStyle = "text-xs uppercase tracking-wider";
      break;
    default:
      variantStyle = "text-base";
      break;
  }

  
  let themeStyle = "";
  switch (theme) {
    case "primary":
      themeStyle = "text-(--primary-color)";
      break;
    case "secondary":
      themeStyle = "text-(--secondary-color)";
      break;
    case "tertiary":
      themeStyle = "text-(--tertiary-color)";
      break;
    case "quaternary":
      themeStyle = "text-(--quaternary-color)";
      break;
    case "quinary":
      themeStyle = "text-(--quinary-color)";
      break;
    case "senary":
      themeStyle = "text-(--senary-color)";
      break;
    case "septenary":
      themeStyle = "text-white";
      break;
    default:
      themeStyle = "text-white";
      break;
  }

  return (
    <Component className={clsx(variantStyle, themeStyle, className)}>
      {children}
    </Component>
  );
};