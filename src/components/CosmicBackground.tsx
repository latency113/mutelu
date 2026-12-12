// Deterministic star field: fixed positions keep server and client markup identical.
const STARS = Array.from({ length: 56 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  top: (i * 29 + 7) % 100,
  size: i % 7 === 0 ? 2 : 1,
  delay: (i % 9) * 0.7,
  duration: 3.4 + (i % 5) * 0.8,
  opacity: 0.2 + (i % 4) * 0.15,
}));

export default function CosmicBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      {/* Violet crown */}
      <div className="absolute inset-0 bg-[radial-gradient(80%_50%_at_50%_-15%,rgba(139,92,246,0.28)_0%,transparent_70%)]" />
      {/* Warm rose lower light */}
      <div className="absolute inset-0 bg-[radial-gradient(60%_45%_at_85%_105%,rgba(236,72,153,0.24)_0%,transparent_70%)]" />
      {/* Soft magenta counter-glow */}
      <div className="absolute inset-0 bg-[radial-gradient(45%_35%_at_10%_85%,rgba(192,38,211,0.16)_0%,transparent_70%)]" />

      {/* Star field */}
      <div className="absolute inset-0">
        {STARS.map((star, index) => (
          <span
            key={index}
            className="animate-twinkle absolute rounded-full bg-[#ffe4f5]"
            style={
              {
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: `${star.delay}s`,
                ['--star-duration']: `${star.duration}s`,
                ['--star-opacity']: star.opacity,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Quiet vignette to keep text crisp */}
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_40%,transparent_0%,rgba(18,10,31,0.55)_100%)]" />
    </div>
  );
}
