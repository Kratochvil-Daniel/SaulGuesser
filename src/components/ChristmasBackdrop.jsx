import { useEffect, useState } from 'react';
import Snowfall from 'react-snowfall';

const SNOWFLAKE_SVG_DATA_URLS = [
  `data:image/svg+xml;utf8,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.92)" stroke-width="1.6" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07M12 5l-2-2m2 2 2-2M12 19l-2 2m2-2 2 2M5 12l-2-2m2 2-2 2M19 12l2-2m-2 2 2 2"/></svg>'
  )}`,
  `data:image/svg+xml;utf8,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="rgba(224,242,254,0.88)" stroke-width="1.5" stroke-linecap="round"><path d="M12 2v20M3.34 7l17.32 10M20.66 7 3.34 17M12 6l-1.8-1.8M12 6l1.8-1.8M12 18l-1.8 1.8M12 18l1.8 1.8"/></svg>'
  )}`,
];

export function ChristmasBackdrop() {
  const [crystalImages, setCrystalImages] = useState([]);

  useEffect(() => {
    let active = true;
    const loaded = [];
    let pending = SNOWFLAKE_SVG_DATA_URLS.length;

    SNOWFLAKE_SVG_DATA_URLS.forEach((src) => {
      const img = new window.Image();
      img.onload = () => {
        loaded.push(img);
        pending -= 1;
        if (pending === 0 && active) {
          setCrystalImages([...loaded]);
        }
      };
      img.onerror = () => {
        pending -= 1;
      };
      img.src = src;
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* Layer 1: Fine ambient snow particles */}
      <Snowfall
        snowflakeCount={110}
        color="rgba(241, 245, 249, 0.78)"
        radius={[0.8, 3.2]}
        speed={[0.6, 2.2]}
        wind={[-0.4, 1.4]}
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      />

      {/* Layer 2: Crisp crystalline SVG snowflakes */}
      {crystalImages.length > 0 && (
        <Snowfall
          snowflakeCount={24}
          images={crystalImages}
          radius={[10, 20]}
          speed={[0.45, 1.35]}
          wind={[-0.6, 1.1]}
          rotationSpeed={[-0.8, 0.8]}
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 5,
            pointerEvents: 'none',
            opacity: 0.62,
          }}
        />
      )}

      {/* Winter horizon silhouette: soft snowdrifts & pine trees */}
      <div className="sg-winter-horizon" aria-hidden="true">
        <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="sg-winter-horizon-svg">
          <defs>
            <linearGradient id="sgSnowHillBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(226, 232, 240, 0.08)" />
              <stop offset="100%" stopColor="rgba(15, 23, 20, 0.45)" />
            </linearGradient>
            <linearGradient id="sgSnowHillFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(248, 250, 252, 0.1)" />
              <stop offset="100%" stopColor="rgba(7, 13, 11, 0.72)" />
            </linearGradient>
          </defs>
          <path
            d="M0 150 Q 260 95, 540 140 T 1080 128 T 1440 148 L1440 220 L0 220 Z"
            fill="url(#sgSnowHillBack)"
          />
          {/* Subtle distant pine silhouettes */}
          <g fill="rgba(10, 28, 20, 0.62)">
            <polygon points="86,138 104,88 122,138" />
            <polygon points="116,144 132,102 148,144" />
            <polygon points="196,132 218,74 240,132" />
            <polygon points="1190,136 1212,78 1234,136" />
            <polygon points="1248,142 1266,96 1284,142" />
            <polygon points="1330,138 1352,82 1374,138" />
          </g>
          <path
            d="M0 176 Q 360 132, 740 168 T 1440 162 L1440 220 L0 220 Z"
            fill="url(#sgSnowHillFront)"
          />
        </svg>
      </div>
    </>
  );
}

const LIGHT_BULB_COLORS = ['gold', 'crimson', 'emerald', 'warm', 'crimson', 'gold', 'emerald', 'warm', 'gold', 'crimson', 'emerald', 'warm'];

export function ChristmasStringLights() {
  return (
    <div className="sg-christmas-lights" aria-hidden="true">
      <svg className="sg-christmas-wire" viewBox="0 0 820 26" preserveAspectRatio="none">
        <path
          d="M0 4 Q 102 22, 205 10 T 410 12 T 615 10 T 820 4"
          fill="none"
          stroke="rgba(255, 255, 255, 0.16)"
          strokeWidth="1.5"
        />
      </svg>
      <div className="sg-christmas-bulbs">
        {LIGHT_BULB_COLORS.map((tone, index) => (
          <span
            key={index}
            className={`sg-christmas-bulb is-${tone}`}
            style={{ animationDelay: `${(index % 5) * 0.45}s` }}
          />
        ))}
      </div>
    </div>
  );
}
