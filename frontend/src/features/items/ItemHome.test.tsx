import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { ItemHome } from "./ItemHome";
import type { Item } from "./useItems";

const site = { id: "home", name: "Home", type: "site" } as const;
const garage = { id: "garage", name: "Garage", type: "room" } as const;
const shelf = { id: "shelf", name: "Shelf 2", type: "shelf" } as const;
const cables = { id: "cables", name: "Cables", type: "bin" } as const;

function renderHome(path: Item["path"]) {
  const item = {
    path,
    home_location_id: path.at(-1)?.id ?? null,
    status: "in_place",
    own_item_of: null,
  } as Item;
  renderWithTheme(<ItemHome item={item} />);
  return screen.getByRole("link");
}

test("the path to an item's home starts at the room and ends at the home", () => {
  const home = renderHome([site, garage, shelf, cables]);
  expect(home.textContent).toBe("GarageShelf 2Cables");
  expect(home).toHaveAttribute("href", "/locations/cables");
});

test("an item kept in the room itself names only the room", () => {
  expect(renderHome([site, garage]).textContent).toBe("Garage");
});

test("with no room the path starts at the site", () => {
  expect(renderHome([site, shelf]).textContent).toBe("HomeShelf 2");
});

test("an item with no home leads to what still needs details", () => {
  const home = renderHome([]);
  expect(home.textContent).toBe("No location");
  expect(home).toHaveAttribute("href", "/views/needs-details");
});
