"use client";

import { Download } from "lucide-react";
import { useState, useTransition } from "react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { css } from "../../../../styled-system/css";

import { importPlanFromDocs } from "../lib/actions.server";

const messageStyle = css({ color: "textMuted", textStyle: "sm" });
const errorStyle = css({ color: "dangerText", textStyle: "sm" });

export function ImportPlanButton() {
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    setMessage(null);
    startTransition(async () => {
      const result = await importPlanFromDocs();
      setIsError(!result.success);
      setMessage(
        result.success
          ? result.imported
            ? `${result.imported}개를 가져왔습니다.`
            : "이미 모두 가져왔습니다."
          : (result.error ?? "가져오지 못했습니다.")
      );
    });
  }

  return (
    <div className={css({ alignItems: "center", display: "flex", gap: 3 })}>
      <Button disabled={isPending} onClick={handleClick} type="button" variant="outline">
        <Download aria-hidden="true" className={css({ h: 4, w: 4 })} />
        문서 일정 가져오기
      </Button>
      {message ? (
        <span
          className={cn(isError ? errorStyle : messageStyle)}
          role={isError ? "alert" : "status"}
        >
          {message}
        </span>
      ) : null}
    </div>
  );
}
