import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CartProvider } from "../../cart/CartContext.jsx";
import CatalogPage from "../CatalogPage.jsx";

function renderCatalog(searchQuery = "") {
  return render(
    <MemoryRouter>
      <CartProvider>
        <CatalogPage searchQuery={searchQuery} />
      </CartProvider>
    </MemoryRouter>,
  );
}

it("debounces title search and highlights matching text", () => {
  vi.useFakeTimers();

  try {
    const { container } = renderCatalog("КРОС");

    act(() => {
      vi.advanceTimersByTime(499);
    });
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(6);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
    expect(container.querySelector("mark").textContent).toBe("Крос");
  } finally {
    vi.useRealTimers();
  }
});

it("shows a message when the title search has no matches", () => {
  vi.useFakeTimers();

  try {
    renderCatalog("несуществующий товар");

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(
      screen.getByText("По вашему запросу ничего не найдено"),
    ).toBeTruthy();
  } finally {
    vi.useRealTimers();
  }
});

it("renders images for all products with available files", () => {
  renderCatalog();

  const imageAlts = screen
    .getAllByRole("img")
    .map((image) => image.getAttribute("alt"));
  expect(imageAlts).toEqual([
    "Футболка с принтом",
    "Кроссовки беговые",
    "Рюкзак городской",
    "Часы наручные",
    "Куртка демисезонная",
    "Шапка вязаная",
  ]);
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
