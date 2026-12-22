import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SelectField } from "@/shared/components/ui/SelectField";

const OPTIONS = [
  { value: 1, label: "First" },
  { value: 2, label: "Second" },
];

const renderSelect = (value: number | null = null) => {
  const onChange = vi.fn();
  const { unmount } = render(
    <>
      <span id="label">Branch</span>
      <SelectField
        id="branch"
        labelId="label"
        value={value}
        options={OPTIONS}
        placeholder="Pick one"
        onChange={onChange}
      />
    </>,
  );
  return { onChange, unmount, button: screen.getByRole("combobox") };
};

describe("SelectField", () => {
  it("picks an option with the mouse and closes", () => {
    const { button, onChange, unmount } = renderSelect();
    expect(button.textContent).toBe("Pick one");

    fireEvent.click(button);
    fireEvent.click(screen.getByRole("option", { name: "Second" }));

    expect(onChange).toHaveBeenCalledWith(2);
    expect(screen.queryByRole("listbox")).toBeNull();
    unmount();
  });

  it("picks an option with the keyboard", () => {
    const { button, onChange, unmount } = renderSelect(1);

    fireEvent.keyDown(button, { key: "ArrowDown" });
    fireEvent.keyDown(button, { key: "ArrowDown" });
    fireEvent.keyDown(button, { key: "Enter" });

    expect(onChange).toHaveBeenCalledWith(2);
    unmount();
  });

  it("closes on Escape and on blur without a choice", () => {
    const { button, onChange, unmount } = renderSelect();

    fireEvent.click(button);
    fireEvent.keyDown(button, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();

    fireEvent.click(button);
    fireEvent.blur(button);
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
    unmount();
  });
});
