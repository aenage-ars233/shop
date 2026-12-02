import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { CartProvider } from "../../cart/CartContext.jsx";
import ProductPage from "../ProductPage.jsx";

function renderProduct(id) {
  return render(
    <MemoryRouter initialEntries={[`/product/${id}`]}>
      <CartProvider>
        <Routes>
          <Route path="/product/:id" element={<ProductPage />} />
        </Routes>
      </CartProvider>
    </MemoryRouter>,
  );
}

it("renders the product image when its file exists", () => {
  renderProduct(1);

  expect(screen.getByRole("img", { name: "Футболка с принтом" })).toBeTruthy();
});

it("renders the backpack image when its file exists", () => {
  renderProduct(3);

  expect(screen.getByRole("img", { name: "Рюкзак городской" })).toBeTruthy();
});

it("keeps the placeholder when the product image fails to load", () => {
  renderProduct(1);

  const image = screen.getByRole("img", { name: "Футболка с принтом" });
  const placeholder = image.parentElement;
  fireEvent.error(image);

  expect(screen.queryByRole("img")).toBeNull();
  expect(placeholder.isConnected).toBe(true);
  expect(placeholder.childElementCount).toBe(0);
});
