"use client";

import { useEffect } from "react";

/** 프로덕션에서만 서비스 워커를 등록한다(개발 서버 캐시 혼선 방지). */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.error("[sw] 등록 실패", error);
    });
  }, []);

  return null;
}
