import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 화면은 모두 /dashboard 아래에 있다. 짧은 주소로 들어와도 열리게 한다.
  async redirects() {
    return ["calendar", "experiences", "analyses"].map((page) => ({
      source: `/${page}`,
      destination: `/dashboard/${page}`,
      permanent: false
    }));
  }
};

export default nextConfig;
