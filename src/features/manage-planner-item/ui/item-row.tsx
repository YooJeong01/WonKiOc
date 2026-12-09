"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";

import {
  CATEGORY_LABELS,
  type PlannerItem
} from "@/entities/planner-item";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Tag } from "@/shared/ui/tag";
import { css } from "../../../../styled-system/css";

import {
  removePlannerItem,
  togglePlannerItemDone,
  updatePlannerItemMinutes
} from "../lib/actions.server";

const doneTitle = css({ color: "textMuted", textDecoration: "line-through" });

export function ItemRow({ item }: { item: PlannerItem }) {
  const [error, setError] = useState<string | null>(null);
  const [minutes, setMinutes] = useState(
    item.plannedMinutes === null ? "" : String(item.plannedMinutes)
  );
  const [isPending, startTransition] = useTransition();
  const isEvent = item.kind === "event";

  function run(action: () => Promise<{ success: boolean; error?: string }>) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.success) setError(result.error ?? "저장하지 못했습니다.");
    });
  }

  function saveMinutes() {
    const next = minutes === "" ? null : Number(minutes);
    if (next === item.plannedMinutes) return;
    run(() => updatePlannerItemMinutes(item.id, next));
  }

  return (
    <li
      className={css({
        alignItems: "center",
        borderBottomWidth: "1px",
        borderColor: "border",
        display: "flex",
        flexWrap: "wrap",
        gap: 2,
        py: 2
      })}
    >
      {isEvent ? (
        <Tag variant={item.dayType === "appointment" ? "yellow" : "blue"}>
          {item.dayType === "appointment" ? "약속" : "근무"}
        </Tag>
      ) : (
        <input
          aria-label={`${item.title} 완료`}
          checked={item.done}
          className={css({ h: 4, w: 4 })}
          disabled={isPending}
          onChange={(e) => run(() => togglePlannerItemDone(item.id, e.target.checked))}
          type="checkbox"
        />
      )}
      <span
        className={cn(
          css({ flex: "1 1 200px", minW: 0, textStyle: "sm" }),
          item.done ? doneTitle : undefined
        )}
      >
        {item.title}
      </span>
      {item.category ? <Tag>{CATEGORY_LABELS[item.category]}</Tag> : null}
      {isEvent ? null : (
        <Input
          aria-label={`${item.title} 하루 배정 시간(분)`}
          className={css({ h: 8, w: "84px" })}
          disabled={isPending}
          inputMode="numeric"
          max={1440}
          min={0}
          onBlur={saveMinutes}
          onChange={(e) => setMinutes(e.target.value)}
          placeholder="분"
          step={5}
          type="number"
          value={minutes}
        />
      )}
      <Button
        aria-label={`${item.title} 삭제`}
        disabled={isPending}
        onClick={() => run(() => removePlannerItem(item.id))}
        size="icon"
        type="button"
        variant="ghost"
      >
        <Trash2 aria-hidden="true" className={css({ h: 4, w: 4 })} />
      </Button>
      {error ? (
        <p
          className={css({ color: "dangerText", flexBasis: "100%", textStyle: "sm" })}
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </li>
  );
}
