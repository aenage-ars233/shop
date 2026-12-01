import { renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { products } from "../../data/products.js";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.resetModules();
});

it("uses bundled products without requesting the API", async () => {
  vi.stubEnv("VITE_USE_MOCK_DATA", "false");
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  const { useProducts } = await import("../useProducts.js");

  const { result } = renderHook(() => useProducts());

  expect(result.current.status).toBe("success");
  expect(result.current.products).toEqual(products);
  expect(fetchMock).not.toHaveBeenCalled();
});
