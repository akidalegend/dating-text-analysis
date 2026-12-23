import { describe, expect, it } from "vitest";
import { removeName } from "@/lib/roast-text";

describe("removeName", () => {
  it("keeps the match's name off the shareable card", () => {
    expect(removeName("Sam replies like Sam's paying per letter.", "Sam")).toBe(
      "Your match replies like your match's paying per letter.",
    );
    expect(removeName("You write essays. Zoë sends emojis.", "Zoë Müller")).toBe(
      "You write essays. Your match sends emojis.",
    );
  });

  it("leaves other words and nameless chats alone", () => {
    expect(removeName("Same energy, zero effort.", "Sam")).toBe("Same energy, zero effort.");
    expect(removeName("Zero effort.", "")).toBe("Zero effort.");
  });
});
