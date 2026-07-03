import { Bangers } from "next/font/google";

const bangers = Bangers({
  weight: "400",
  subsets: ["latin"],
});

function HeroLine({ children }: { children: string }) {
  return (
    <span className="relative block">
      <span className="hero-title-shadow" aria-hidden="true">
        {children}
      </span>
      <span className="hero-title-main">{children}</span>
    </span>
  );
}

export function HeroTitle() {
  return (
    <div
      className={`${bangers.className} pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6`}
    >
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <filter id="hero-text-roughen" x="-30%" y="-30%" width="160%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="4" result="noise" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="3.5"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter id="hero-text-roughen-heavy" x="-35%" y="-35%" width="170%" height="170%">
            <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="5" result="noise" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <h1 className="hero-title text-center leading-[0.92]">
        <HeroLine>let&apos;s find some memes</HeroLine>
        <HeroLine>shall we?</HeroLine>
      </h1>
    </div>
  );
}
