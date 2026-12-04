import { describe, it, expect } from "vitest";
import { formatGuideForDevice } from "@/lib/simulator/guide-formatter";

describe("formatGuideForDevice", () => {
  it("removes click alternatives and prioritizes TAB/ENTER/keyboard on desktop", () => {
    expect(
      formatGuideForDevice(
        "Press TAB to select [Yes] and press ENTER (or click [Yes]).",
        false
      )
    ).toBe("Press TAB to select [Yes] and press ENTER.");

    expect(
      formatGuideForDevice(
        "Click [Yes] or press TAB then ENTER to confirm logout.",
        false
      )
    ).toBe("Press TAB to [Yes], then press ENTER to confirm logout.");

    expect(
      formatGuideForDevice(
        "Click F5 OPTION on the right button column or press F5 on your keyboard.",
        false
      )
    ).toBe("Press F5 on your keyboard.");

    expect(
      formatGuideForDevice(
        "Close the setup window by pressing Ctrl+Alt+C (or click 'Close Window (Ctrl+Alt+C)').",
        false
      )
    ).toBe("Close the setup window by pressing Ctrl+Alt+C.");

    expect(
      formatGuideForDevice(
        "Select [No] (press ENTER on [No] or click [No]) to report the discrepancy.",
        false
      )
    ).toBe("Select [No] (press ENTER on [No]) to report the discrepancy.");
  });

  it("uses tap-friendly wording on mobile/touch devices", () => {
    expect(
      formatGuideForDevice(
        "Press TAB to select [Yes] and press ENTER (or click [Yes]).",
        true
      )
    ).toBe("Press TAB to select [Yes] and press ENTER (or tap [Yes]).");

    expect(
      formatGuideForDevice("Click F8 LOGOUT in the right column.", true)
    ).toBe("Tap F8 LOGOUT in the right column.");
  });
});
