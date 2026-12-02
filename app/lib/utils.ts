import crypto from "crypto";

export const generateTransactionRef = () => {
  const date = new Date().toISOString().split("T")[0].replace(/-/g, "");
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `TXN-${date}-${random}`;
};
