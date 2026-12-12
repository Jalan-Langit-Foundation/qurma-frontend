import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  formatAmountInput,
  SUBMIT_FAILED_MESSAGE,
  useDepositSubmit,
} from "@/features/payments/hooks/use-deposit-submit";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const jpeg = new File([new Uint8Array([0xff, 0xd8, 0xff])], "bukti.jpg", {
  type: "image/jpeg",
});
const submitEvent = { preventDefault: () => {} } as React.FormEvent;

function setup(action: Parameters<typeof useDepositSubmit>[0]["action"]) {
  const popup = { close: vi.fn(), opener: {}, location: { href: "" } };
  vi.spyOn(window, "open").mockReturnValue(popup as unknown as Window);
  const hook = renderHook(() =>
    useDepositSubmit({
      remaining: 2_000_000,
      action,
      successUrlPrefix: "/tabungan/setor?kode=",
    }),
  );
  act(() => {
    hook.result.current.setAmount("500000");
    hook.result.current.setProof(jpeg);
  });
  return { hook, popup };
}

afterEach(() => {
  vi.restoreAllMocks();
  push.mockReset();
});

describe("formatAmountInput", () => {
  it("memformat angka saat diketik", () => {
    expect(formatAmountInput("1250000")).toBe("1.250.000");
    expect(formatAmountInput("abc")).toBe("");
  });
});

describe("useDepositSubmit", () => {
  it("isian belum lengkap → galat per kolom, tidak membuka WhatsApp", () => {
    const open = vi.spyOn(window, "open");
    const { result } = renderHook(() =>
      useDepositSubmit({
        remaining: 2_000_000,
        action: vi.fn(),
        successUrlPrefix: "/x",
      }),
    );
    act(() => result.current.submit(submitEvent));
    expect(result.current.errors.amount).toBeDefined();
    expect(result.current.errors.proof).toBeDefined();
    expect(open).not.toHaveBeenCalled();
  });

  it("koneksi putus → tab kosong ditutup & pesan tampil (A6)", async () => {
    const { hook, popup } = setup(() => Promise.reject(new Error("offline")));
    await act(async () => hook.result.current.submit(submitEvent));
    expect(popup.close).toHaveBeenCalled();
    expect(hook.result.current.message).toBe(SUBMIT_FAILED_MESSAGE);
    expect(push).not.toHaveBeenCalled();
  });

  it("berhasil → WhatsApp dibuka di tab tadi & pindah ke halaman status", async () => {
    const { hook, popup } = setup(async () => ({
      ok: true,
      submissionCode: "TRX-1",
      whatsappUrl: "https://wa.me/62?text=TRX-1",
    }));
    await act(async () => hook.result.current.submit(submitEvent));
    expect(popup.location.href).toBe("https://wa.me/62?text=TRX-1");
    expect(popup.opener).toBeNull();
    expect(push).toHaveBeenCalledWith("/tabungan/setor?kode=TRX-1");
  });
});
