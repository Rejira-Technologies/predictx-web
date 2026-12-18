import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const mockStats = {
  totalValueLocked: 1_250_000,
  activePredictions: 42,
  communityMembers: 3100,
  totalPayouts: 840_000,
};

const capturedHeaderProps: any[] = [];

vi.mock("framer-motion", () => ({
  useInView: () => false,
  useReducedMotion: () => true,
  motion: {
    div: ({ children }: any) => <div>{children}</div>,
    h2: ({ children, initial, transition, ...rest }: any) => {
      capturedHeaderProps.push({ initial, transition });
      return <h2 {...rest}>{children}</h2>;
    },
    p: ({ children }: any) => <p>{children}</p>,
  },
}));

vi.mock("@/hooks/use-mock-data", () => ({
  useMockData: (selector?: (s: { platformStats: typeof mockStats }) => unknown) => {
    expect(typeof selector).toBe("function");
    return selector!({ platformStats: mockStats });
  },
}));

import { HomePlatformStats } from "@/components/home/platform-stats";

describe("HomePlatformStats (#726, #727, #728)", () => {
  it("subscribes to platformStats slice, renders real values before in-view, and honours reduced motion", () => {
    capturedHeaderProps.length = 0;
    const html = renderToStaticMarkup(<HomePlatformStats />);
    expect(html).toContain("$1.25M");
    expect(html).toContain("$840.00K");
    expect(html).not.toContain("$0");
    expect(capturedHeaderProps[0].initial).toEqual({ opacity: 0, y: 0 });
    expect(capturedHeaderProps[0].transition.duration).toBe(0);
  });
});
