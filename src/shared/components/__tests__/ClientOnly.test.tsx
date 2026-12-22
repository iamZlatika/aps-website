import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { ClientOnly } from "@/shared/components/ClientOnly";

describe("ClientOnly", () => {
  it("renders only the fallback on the server", () => {
    const Private = vi.fn(() => <p>private</p>);

    const html = renderToString(
      <ClientOnly fallback={<p>loading</p>}>
        <Private />
      </ClientOnly>,
    );

    expect(html).toContain("loading");
    expect(Private).not.toHaveBeenCalled();
  });

  it("renders children in the browser", () => {
    render(
      <ClientOnly fallback={<p>loading</p>}>
        <p>private</p>
      </ClientOnly>,
    );

    expect(screen.queryByText("private")).not.toBeNull();
    expect(screen.queryByText("loading")).toBeNull();
  });
});
