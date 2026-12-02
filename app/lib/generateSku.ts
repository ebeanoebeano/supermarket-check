// lib/generateSku.ts
import { nanoid } from "nanoid";

export const generateSku = (prefix = "SKU") => {
  return `${prefix}-${nanoid(8).toUpperCase()}`;
};
