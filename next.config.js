/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  async rewrites() {
    return [
      { source: "/olympus-mail", destination: "/olympus-mail/home.html" },
      {
        source: "/olympus-mail/:page(privacy|terms)",
        destination: "/olympus-mail/:page.html",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/olympus-mail/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
          },
          { key: "Cache-Control", value: "public, max-age=300, no-transform" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
