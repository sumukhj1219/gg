import type { FlowerPalette } from "../types";

export const soilColors = {
  base: "#4a3322",
  speckles: ["#2b1d13", "#3a281a", "#5c412b", "#77583b", "#8f7253"],
  faceTop: "#3a2617",
  faceBottom: "#1a110a",
  strata: ["#4b3220", "#2c1d12", "#5a3d27"],
};

export const mossColors = {
  shadow: "rgba(8, 18, 4, 0.6)",
  tones: ["#1e3814", "#284d18", "#33631c", "#417a21", "#548f27", "#6ea630", "#8cbd3a", "#acd34b"],
  highlight: "#d6ec86",
};

export const grassColors = ["#244a14", "#2f5c19", "#3d7120", "#4f8727", "#66a02f", "#82b83a"];

export const leafColors = ["#17300d", "#1f4012", "#2a5317", "#35661c", "#437a22", "#56912a", "#6ca934"];

export const cloverColors = { leaf: "#3c7a24", light: "#68a840", dark: "#244c14" };

export const flowerColors: Record<FlowerPalette, { petal: string; shade: string; center: string }> = {
  white: { petal: "#f8f5ec", shade: "#cfc8b6", center: "#e9b52c" },
  butter: { petal: "#f7e480", shade: "#d1b342", center: "#c77c1c" },
  lilac: { petal: "#cdb9f2", shade: "#9a80cc", center: "#f2d14a" },
  blush: { petal: "#f6bccb", shade: "#cf8399", center: "#f3d35a" },
};

export const pebbleColors = [
  { light: "#b3aa9b", dark: "#5f574c" },
  { light: "#a2917c", dark: "#56483a" },
  { light: "#c2bcb1", dark: "#6c6760" },
  { light: "#d6cfc2", dark: "#7d756a" },
  { light: "#9a8f86", dark: "#4a423c" },
];

/** Light comes from the top-left, so shadows fall down-right. */
export const light = { dx: -0.7071, dy: -0.7071, shadowX: 1, shadowY: 1.4 };
