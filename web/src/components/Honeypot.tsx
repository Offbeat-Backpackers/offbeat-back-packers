export const Honeypot = () => (
  <div className="absolute -left-[9999px]" aria-hidden><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
);
