"use client";

import Image, { type ImageLoaderProps } from "next/image";
import { useState } from "react";
import type { Listing } from "@/lib/types";

/** Unsplash resizes the photo itself, so phones download a small one. */
const unsplash = ({ src, width }: ImageLoaderProps) =>
  `https://images.unsplash.com/photo-${src}?auto=format&fit=crop&w=${width}&h=${Math.round(width * 0.62)}&q=75`;

export function ListingPicture({ listing }: { listing: Listing }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative h-52 overflow-hidden bg-brand-soft">
      {/* Offline, the drawing takes the photo's place. */}
      {failed ? (
        <Drawing listing={listing} />
      ) : (
        <Image
          loader={unsplash}
          src={listing.photo.id}
          alt={listing.photo.alt}
          fill
          sizes="(min-width: 1280px) 370px, (min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function Drawing({ listing }: { listing: Listing }) {
  const kind = listing.property.includes("plot")
    ? "plot"
    : listing.property === "Apartment"
      ? "apartment"
      : listing.property === "Commercial shop"
        ? "shop"
        : listing.property.includes("Kanal")
          ? "villa"
          : "house";
  const wall = "var(--surface)";
  const glass = "var(--plot-new)";
  const warm = "var(--accent)";
  const edge = "var(--line)";
  return (
    <svg
      viewBox="0 0 400 190"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label={`Drawing of a ${listing.property}`}
      className="block size-full bg-brand-soft"
    >
      <rect y="158" width="400" height="32" fill="var(--plot-lost)" />
      {kind === "house" && (
        <g>
          <rect x="128" y="62" width="150" height="96" fill={wall} stroke={edge} />
          <rect x="108" y="50" width="122" height="14" fill={glass} />
          <rect x="220" y="84" width="76" height="74" fill={warm} />
          <rect x="212" y="78" width="94" height="8" fill={glass} />
          <rect x="144" y="80" width="54" height="26" fill={glass} />
          <rect x="144" y="120" width="26" height="38" fill={glass} />
          <rect x="234" y="104" width="48" height="54" fill={wall} />
        </g>
      )}
      {kind === "villa" && (
        <g>
          <rect x="62" y="88" width="276" height="70" fill={wall} stroke={edge} />
          <rect x="104" y="40" width="160" height="52" fill={wall} stroke={edge} />
          <rect x="90" y="30" width="190" height="12" fill={glass} />
          <rect x="48" y="80" width="304" height="10" fill={glass} />
          <rect x="120" y="54" width="60" height="28" fill={glass} />
          <rect x="194" y="54" width="54" height="28" fill={glass} />
          <rect x="178" y="104" width="46" height="54" fill={warm} />
          <rect x="80" y="106" width="78" height="30" fill={glass} />
          <rect x="246" y="106" width="76" height="52" fill="var(--surface-2)" stroke={edge} />
        </g>
      )}
      {kind === "apartment" && (
        <g>
          <rect x="138" y="14" width="124" height="144" fill={wall} stroke={edge} />
          <rect x="262" y="58" width="52" height="100" fill={glass} />
          {[26, 58, 90].map((y) =>
            [152, 188, 224].map((x) => (
              <rect key={`${x}-${y}`} x={x} y={y} width="24" height="20" fill={x === 188 && y === 58 ? warm : glass} />
            )),
          )}
          <rect x="186" y="124" width="28" height="34" fill={warm} />
        </g>
      )}
      {kind === "shop" && (
        <g>
          <rect x="96" y="44" width="208" height="114" fill={wall} stroke={edge} />
          <rect x="96" y="44" width="208" height="26" fill={glass} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <path key={i} d={`M${88 + i * 28} 78h28v16a14 14 0 0 1-28 0z`} fill={i % 2 ? wall : warm} stroke={edge} />
          ))}
          <rect x="112" y="118" width="108" height="40" fill={glass} />
          <rect x="238" y="114" width="46" height="44" fill={glass} />
        </g>
      )}
      {kind === "plot" && (
        <g>
          <path
            d="M112 112h176l52 58H60z"
            fill="var(--success-soft)"
            stroke="var(--plot-closed)"
            strokeWidth="3"
            strokeDasharray="9 7"
          />
          {[
            [112, 112],
            [288, 112],
            [340, 170],
            [60, 170],
          ].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x - 4} y={y - 18} width="8" height="22" fill={warm} />
          ))}
          <rect x="196" y="74" width="7" height="66" fill={glass} />
          <rect x="160" y="50" width="80" height="34" rx="3" fill={glass} />
          <rect x="172" y="64" width="56" height="6" fill={wall} />
        </g>
      )}
    </svg>
  );
}
