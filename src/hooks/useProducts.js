import { useState, useCallback } from "react";
import { products as staticProducts } from "../data/products.js";

export function useProducts() {
  const [products, setProducts] = useState(staticProducts);
  const retry = useCallback(() => setProducts(staticProducts), []);

  return { products, status: "success", error: null, retry };
}
