import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DetailList, DetailRow } from "@/components/ui/detail-list";

describe("DetailRow / DetailList", () => {
  it("label sebagai <dt>, nilai sebagai <dd> yang bisa dipatahkan", () => {
    render(
      <dl>
        <DetailRow label="Nama mudhohi">{"a".repeat(100)}</DetailRow>
      </dl>,
    );
    const term = screen.getByRole("term");
    const value = screen.getByRole("definition");
    expect(term).toHaveTextContent("Nama mudhohi");
    expect(term).toHaveClass("shrink-0");
    expect(value).toHaveClass("min-w-0", "wrap-anywhere", "text-right");
  });

  it("gaya bawaan bisa ditimpa tanpa bentrok kelas", () => {
    render(
      <dl>
        <DetailRow label="Status" valueClassName="text-left font-medium">
          Berjalan
        </DetailRow>
      </dl>,
    );
    const value = screen.getByRole("definition");
    expect(value).toHaveClass("text-left", "font-medium");
    expect(value).not.toHaveClass("text-right");
    expect(value).not.toHaveClass("font-semibold");
  });

  it("DetailList merender semua baris dengan gaya per baris", () => {
    render(
      <DetailList
        className="divide-y"
        items={[
          { label: "Paket", value: "Domba Standar" },
          { label: "Lokasi", value: "Menunggu", valueClassName: "italic" },
        ]}
      />,
    );
    expect(screen.getAllByRole("term")).toHaveLength(2);
    expect(screen.getByText("Menunggu")).toHaveClass("italic");
  });
});
