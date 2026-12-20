import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";

const capturedMotionProps: Record<string, unknown>[] = [];
let reduceMotion = false;

vi.mock("next/link", () => ({
  default: ({ children, href, className }: any) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

vi.mock("framer-motion", () => ({
  useReducedMotion: () => reduceMotion,
  motion: {
    div: ({ children, ...props }: any) => {
      capturedMotionProps.push(props);
      return <div data-testid="match-card-motion">{children}</div>;
    },
  },
}));

import { MatchCard } from "@/components/home/match-card";

const sampleMatch = {
  id: "m1",
  homeTeam: "Arsenal",
  awayTeam: "Chelsea",
  kickoff: "2026-12-25T15:00:00Z",
  venue: "Emirates Stadium",
  status: "upcoming" as const,
};

describe("MatchCard motionProps (#721)", () => {
  it("spreads entrance and hover motion props when reduced motion is off", () => {
    capturedMotionProps.length = 0;
    reduceMotion = false;
    render(
      <MatchCard
        match={sampleMatch as any}
        activePollsCount={2}
        resolvedPollsCount={0}
        totalPollsCount={2}
        totalPool={1000}
        index={1}
      />
    );
    expect(capturedMotionProps[0]).toHaveProperty("initial");
    expect(capturedMotionProps[0]).toHaveProperty("whileInView");
    expect(capturedMotionProps[0]).toHaveProperty("whileHover");
  });

  it("omits entrance motion props when reduced motion is preferred", () => {
    capturedMotionProps.length = 0;
    reduceMotion = true;
    render(
      <MatchCard
        match={sampleMatch as any}
        activePollsCount={2}
        resolvedPollsCount={0}
        totalPollsCount={2}
        totalPool={1000}
        index={1}
      />
    );
    expect(capturedMotionProps[0]).not.toHaveProperty("initial");
    expect(capturedMotionProps[0]).not.toHaveProperty("whileHover");
  });
});
