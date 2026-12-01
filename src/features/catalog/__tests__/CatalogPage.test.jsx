import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CartProvider } from "../../cart/CartContext.jsx";
import CatalogPage from "../CatalogPage.jsx";

function renderCatalog() {
  return render(
    <MemoryRouter>
      <CartProvider>
        <CatalogPage />
      </CartProvider>
    </MemoryRouter>,
  );
}

it("renders available product images and keeps placeholders for missing files", () => {
  renderCatalog();

  const imageAlts = screen
    .getAllByRole("img")
    .map((image) => image.getAttribute("alt"));
  expect(imageAlts).toEqual(["Футболка с принтом"]);

  const missingImageCard = screen
    .getByRole("heading", { name: "Кроссовки беговые" })
    .closest("article");
  expect(missingImageCard.querySelector("img")).toBeNull();
  expect(missingImageCard.firstElementChild).toBeTruthy();
});

it("keeps the placeholder when an image fails to load", () => {
  renderCatalog();

  const image = screen.getByRole("img", { name: "Футболка с принтом" });
  const placeholder = image.parentElement;
  fireEvent.error(image);

  expect(screen.queryByRole("img", { name: "Футболка с принтом" })).toBeNull();
  expect(placeholder.isConnected).toBe(true);
  expect(placeholder.childElementCount).toBe(0);
});
