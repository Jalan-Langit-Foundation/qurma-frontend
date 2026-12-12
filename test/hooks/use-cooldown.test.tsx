import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCooldown } from "@/hooks/use-cooldown";

describe("useCooldown", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("menghitung mundur lalu selesai", () => {
    const { result } = renderHook(() => useCooldown());
    expect(result.current.isCoolingDown).toBe(false);

    act(() => result.current.start(3));
    expect(result.current.secondsLeft).toBe(3);
    expect(result.current.isCoolingDown).toBe(true);

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.secondsLeft).toBe(2);

    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.secondsLeft).toBe(0);
    expect(result.current.isCoolingDown).toBe(false);
  });
});
