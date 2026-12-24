export const terrains = [
  { id: "hills", label: "Hills", line: "Cold mornings, hot chai.", photo: "snow" },
  { id: "coast", label: "Coast", line: "Sand in everything.", photo: "beach" },
  { id: "river", label: "River", line: "Jump first, towel later.", photo: "boat" },
  { id: "city", label: "City", line: "Street food at midnight.", photo: "gateway" },
] as const;
export type Terrain = (typeof terrains)[number]["id"];
