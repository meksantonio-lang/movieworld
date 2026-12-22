import { ImageResponse } from "next/og";

export const alt = "MovieWrld: movie, anime and K-drama reviews, ratings and matchups";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #3b0764 0%, #581c87 50%, #be185d 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 132, fontWeight: 700, letterSpacing: -4 }}>MOVIEWRLD</div>
        <div style={{ fontSize: 40, marginTop: 16, opacity: 0.9 }}>Movies · Anime · K-Drama</div>
        <div style={{ fontSize: 30, marginTop: 28, opacity: 0.75 }}>
          Reviews, ratings, matchups &amp; news
        </div>
      </div>
    ),
    { ...size }
  );
}