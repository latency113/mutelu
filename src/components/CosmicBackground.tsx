export default function CosmicBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      <div className="absolute inset-0 bg-[radial-gradient(75%_45%_at_50%_-10%,#17171b_0%,transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(50%_35%_at_85%_110%,#141417_0%,transparent_70%)]" />
    </div>
  );
}
