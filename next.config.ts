import type { NextConfig } from "next";

/**
 * 완전 정적 사이트입니다. 서버에서 돌아가는 부분이 없어서
 * `npm run build` 하면 out/ 에 HTML·CSS·JS·이미지가 통째로 떨어지고,
 * 아무 정적 호스팅에나 올리면 됩니다. (배포는 README 참고)
 */
const nextConfig: NextConfig = {
  output: "export",

  // 정적 호스팅은 /site/foo 요청을 /site/foo/index.html 로 찾는 쪽이 안전하다
  trailingSlash: true,

  // next/image 최적화 서버가 없으므로 끔 (이 프로젝트는 <img> 를 직접 씀)
  images: { unoptimized: true },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
