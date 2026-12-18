import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#1E3A5F",
          borderRadius: "36px",
          position: "relative",
          color: "#FFFFFF",
          fontSize: 108,
          fontWeight: 800,
          fontFamily: "sans-serif",
        }}
      >
        <span>R</span>
        <div
          style={{
            position: "absolute",
            top: 28,
            right: 28,
            width: 20,
            height: 20,
            borderRadius: 999,
            backgroundColor: "#60A5FA",
          }}
        />
      </div>
    ),
    {
      ...size,
    },
  );
}
