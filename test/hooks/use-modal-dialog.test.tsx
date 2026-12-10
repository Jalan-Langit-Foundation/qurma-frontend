import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useModalDialog } from "@/hooks/use-modal-dialog";

function Dialog({ open }: { open: boolean }) {
  const ref = useModalDialog(open);
  return <dialog ref={ref}>isi</dialog>;
}

function Two({ a, b }: { a: boolean; b: boolean }) {
  return (
    <>
      <Dialog open={a} />
      <Dialog open={b} />
    </>
  );
}

const overflow = () => document.documentElement.style.overflow;

describe("useModalDialog: kunci gulir halaman", () => {
  it("terkunci selama dialog terbuka, pulih setelah ditutup", () => {
    const { rerender } = render(<Two a={false} b={false} />);
    expect(overflow()).toBe("");
    rerender(<Two a b={false} />);
    expect(overflow()).toBe("hidden");
    rerender(<Two a={false} b={false} />);
    expect(overflow()).toBe("");
  });

  it("dialog bertumpuk: baru pulih setelah semuanya tertutup", () => {
    const { rerender } = render(<Two a b={false} />);
    rerender(<Two a b />);
    rerender(<Two a={false} b />);
    expect(overflow()).toBe("hidden");
    rerender(<Two a={false} b={false} />);
    expect(overflow()).toBe("");
  });

  it("pulih bila komponen dilepas saat masih terbuka", () => {
    const { unmount } = render(<Two a b={false} />);
    expect(overflow()).toBe("hidden");
    unmount();
    expect(overflow()).toBe("");
  });
});
