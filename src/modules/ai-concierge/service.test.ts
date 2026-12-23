import { describe, it, expect } from "vitest";
import { detectSafetyAlert } from "./service";

describe("Tanya RumaFix CS AI Guardrails", () => {
  it("triggers electrical safety alert on sparks, burning smell, or shock keywords", () => {
    const alert = detectSafetyAlert("Stopkontak saya keluar percikan dan bau gosong!");
    expect(alert).not.toBeNull();
    expect(alert).toContain("MCB");
  });

  it("triggers water emergency alert on burst pipe", () => {
    const alert = detectSafetyAlert("Pipa pecah air menyembur deras dekat kulkas!");
    expect(alert).not.toBeNull();
    expect(alert).toContain("keran utama");
  });

  it("returns null for routine maintenance queries", () => {
    const alert = detectSafetyAlert("Berapa harga wajar cuci AC rutin?");
    expect(alert).toBeNull();
  });
});
