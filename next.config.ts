import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Fotos que llegan del backend (subidas a Cloudinary).
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/*/image/upload/**" }],
  },
  async redirects() {
    // Direcciones de la versión estática anterior → rutas nuevas
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/login/index.html", destination: "/login", permanent: true },
      { source: "/cliente/index.html", destination: "/cliente", permanent: true },
      { source: "/admin/cuadrillas", destination: "/admin/personal", permanent: false },
      { source: "/admin/index.html", destination: "/admin", permanent: true },
    ];
  },
};

export default nextConfig;
