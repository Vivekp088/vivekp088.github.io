// Decisions for synthetic requests only. Nothing is stored or transmitted.
export function decision(category, choices = {}) {
  if (category === "essential") return "Allow";
  if (category !== "analytics" && category !== "marketing") return "Review";
  return Object.hasOwn(choices, category) && choices[category] === true ? "Allow" : "Block";
}
export function classify(inventory, choices) {
  return inventory.map(({ name, category }) => ({
    name,
    category,
    result: decision(category, choices),
  }));
}
