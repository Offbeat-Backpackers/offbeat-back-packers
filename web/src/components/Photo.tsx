/** Every photo on the site. Files live in public/photos, so swapping in your own is a file replace. */
export const photos = {
  campfire: "Friends sitting round a campfire at dusk",
  trail: "Four backpackers laughing together below rocky peaks",
  arms: "A row of friends sitting arm in arm, looking out at the view",
  party: "A crowd talking under string lights on a terrace",
  laugh: "Three friends laughing outdoors",
  hikers: "Two hikers with backpacks walking towards snowy mountains",
  rafting: "A raft crew paddling through white water",
  tent: "The view of a pine forest from inside an orange tent",
  van: "A green camper van parked by the sea",
  thali: "A steel thali with curries and flatbread",
  beach: "A palm-lined beach and blue sea",
  gateway: "The Gateway of India under a pink sky",
  snow: "Trekkers following a snow ridge above the clouds",
  boat: "The bow of a wooden boat on a green mountain lake",
  peaks: "Snow peaks lit pink at sunset",
} as const;
export type PhotoName = keyof typeof photos;

export function Photo({ name, className = "", eager, decorative }: { name: PhotoName; className?: string; eager?: boolean; decorative?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export: files are already sized and compressed
    <img src={`/photos/${name}.webp`} alt={decorative ? "" : photos[name]} loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined} decoding="async" className={`object-cover ${className}`} />
  );
}
