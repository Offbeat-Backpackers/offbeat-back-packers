export const terrains = [
  { id: "hills", label: "Hills" },
  { id: "coast", label: "Coast" },
  { id: "desert", label: "Desert" },
  { id: "river", label: "River" },
] as const;
export type Terrain = (typeof terrains)[number]["id"];
