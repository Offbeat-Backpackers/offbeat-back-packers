const Strip = ({ words, className, reverse }: { words: string[]; className: string; reverse?: boolean }) => (
  <div className={`flex w-[110%] -ml-[5%] overflow-hidden whitespace-nowrap py-3 font-display text-2xl font-extrabold md:text-4xl ${className}`}>
    {[0, 1].map((copy) => (
      <p key={copy} aria-hidden={copy === 1} className={`ticker flex shrink-0 gap-8 pr-8 ${reverse ? "ticker-reverse" : ""}`}>
        {[...words, ...words].map((w, i) => <span key={i} aria-hidden={i >= words.length} className="flex items-center gap-8">{w}<span aria-hidden>✺</span></span>)}
      </p>
    ))}
  </div>
);

/** Two crossing ribbons. */
export function Tickers() {
  return (
    <div className="relative z-10 -my-6 overflow-hidden py-8">
      <Strip className="relative z-10 rotate-[-2.5deg] bg-nimbu text-bottle" words={["Arrive alone", "Stay for the fire", "Borrow a charger", "Lose the plan"]} />
      <Strip reverse className="-mt-5 rotate-[2deg] bg-rani text-white" words={["Long tables", "Night buses", "Cold rivers", "Bad guitar", "Good chai"]} />
    </div>
  );
}
