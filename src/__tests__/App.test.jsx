import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../App.jsx";

function renderApp() {
  return render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
});

it("saves only the latest five non-empty searches after the debounce", () => {
  vi.useFakeTimers();

  try {
    renderApp();
    const searchInput = screen.getByRole("searchbox", {
      name: "Поиск по каталогу",
    });

    const queries = [
      "запрос 1",
      "запрос 2",
      "запрос 3",
      "запрос 4",
      "запрос 5",
      "запрос 6",
    ];

    queries.forEach((query, index) => {
      fireEvent.change(searchInput, { target: { value: query } });
      act(() => {
        vi.advanceTimersByTime(499);
      });
      expect(
        JSON.parse(localStorage.getItem("searchHistory") || "[]"),
      ).toEqual(queries.slice(0, index).slice(-5));
      act(() => {
        vi.advanceTimersByTime(1);
      });
    });

    expect(JSON.parse(localStorage.getItem("searchHistory"))).toEqual([
      "запрос 2",
      "запрос 3",
      "запрос 4",
      "запрос 5",
      "запрос 6",
    ]);
  } finally {
    vi.useRealTimers();
  }
});

it("fills the search field when a history item is selected", () => {
  localStorage.setItem(
    "searchHistory",
    JSON.stringify(["футболка", "кроссовки"]),
  );
  renderApp();

  const searchInput = screen.getByRole("searchbox", {
    name: "Поиск по каталогу",
  });
  fireEvent.focus(searchInput);

  expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
    "кроссовки",
    "футболка",
  ]);
  fireEvent.click(screen.getByRole("option", { name: "футболка" }));

  expect(searchInput.value).toBe("футболка");
  expect(screen.queryByRole("listbox")).toBeNull();
});

it("shows the cart item count and hides it when the cart becomes empty", () => {
  renderApp();

  expect(screen.queryByLabelText(/товаров в корзине/i)).toBeNull();

  const addToCartButtons = screen.getAllByRole("button", { name: "В корзину" });
  fireEvent.click(addToCartButtons[0]);
  expect(screen.getByLabelText("Товаров в корзине: 1").textContent).toBe("1");

  fireEvent.click(addToCartButtons[0]);
  expect(screen.getByLabelText("Товаров в корзине: 2").textContent).toBe("2");

  fireEvent.click(screen.getByRole("link", { name: /корзина/i }));
  fireEvent.click(screen.getByRole("button", { name: "Удалить" }));

  expect(screen.queryByLabelText(/товаров в корзине/i)).toBeNull();
});

it.each([
  ["the cart", () => fireEvent.click(screen.getByRole("link", { name: "Корзина" }))],
  [
    "a product page",
    () =>
      fireEvent.click(
        screen.getByRole("link", { name: "Кроссовки беговые" }),
      ),
  ],
])("clears the search field when navigating to %s", (destination, navigate) => {
  vi.useFakeTimers();

  try {
    renderApp();
    const searchInput = screen.getByRole("searchbox", {
      name: "Поиск по каталогу",
    });

    fireEvent.change(searchInput, { target: { value: "КРОС" } });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(searchInput.value).toBe("КРОС");

    navigate();

    expect(
      screen.getByRole("searchbox", { name: "Поиск по каталогу" }).value,
    ).toBe("");
  } finally {
    vi.useRealTimers();
  }
});
