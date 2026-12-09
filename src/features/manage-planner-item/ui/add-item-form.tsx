"use client";

import { Plus } from "lucide-react";
import { useState, useTransition } from "react";

import { CATEGORY_LABELS, CATEGORY_ORDER, type PlannerCategory } from "@/entities/planner-item";
import { Button } from "@/shared/ui/button";
import { Input, selectStyle } from "@/shared/ui/input";
import { css } from "../../../../styled-system/css";

import { addPlannerTodo } from "../lib/actions.server";

type AddItemFormProps = {
  /** 선택한 날짜(yyyy-MM-dd)를 기본값으로 채운다. */
  defaultDate?: string | null;
};

export function AddItemForm({ defaultDate }: AddItemFormProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState<string | null>(null);
  const [category, setCategory] = useState<PlannerCategory | "">("");
  const [minutes, setMinutes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const dateValue = date ?? defaultDate ?? "";

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await addPlannerTodo({
        title,
        startDate: dateValue || null,
        category: category || null,
        plannedMinutes: minutes === "" ? null : Number(minutes)
      });
      if (!result.success) {
        setError(result.error ?? "할 일을 추가하지 못했습니다.");
        return;
      }
      setTitle("");
      setMinutes("");
    });
  }

  return (
    <form
      className={css({ display: "grid", gap: 2 })}
      onSubmit={handleSubmit}
    >
      <div className={css({ display: "flex", flexWrap: "wrap", gap: 2 })}>
        <Input
          aria-label="할 일"
          className={css({ flex: "1 1 220px", w: "auto" })}
          maxLength={200}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="할 일 추가"
          required
          value={title}
        />
        <Input
          aria-label="날짜 (비우면 날짜 미정)"
          className={css({ w: "auto" })}
          onChange={(e) => setDate(e.target.value)}
          type="date"
          value={dateValue}
        />
        <select
          aria-label="분류"
          className={css({ w: "auto" }) + " " + selectStyle}
          onChange={(e) => setCategory(e.target.value as PlannerCategory | "")}
          value={category}
        >
          <option value="">분류 없음</option>
          {CATEGORY_ORDER.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
        <Input
          aria-label="배정 시간(분)"
          className={css({ w: "110px" })}
          inputMode="numeric"
          max={1440}
          min={0}
          onChange={(e) => setMinutes(e.target.value)}
          placeholder="분"
          step={5}
          type="number"
          value={minutes}
        />
        <Button disabled={isPending} type="submit">
          <Plus aria-hidden="true" className={css({ h: 4, w: 4 })} />
          추가
        </Button>
      </div>
      {error ? (
        <p className={css({ color: "dangerText", textStyle: "sm" })} role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
