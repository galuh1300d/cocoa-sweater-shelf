// The public facts and small pure helpers shared by the sweater shelf page
// (script.js), the site's agent actions (site-actions.js) and the action bridge
// (bridge/bridge-actions.js). Nothing here touches the DOM, so the bridge frame can
// import it without a page.

/**
 * ShelfData keeps the palette, reminder times, limits and page facts in one place.
 */
export class ShelfData {
  /**
   * The yarn colours a memory can be knitted in. `id` is what the agent tools accept.
   */
  static PALETTE = [
    { id: "berry", name: "Berry", hex: "#8e3b46" },
    { id: "moss", name: "Moss", hex: "#4f6b4a" },
    { id: "honey", name: "Honey", hex: "#c98b3a" },
    { id: "fog", name: "Fog", hex: "#6f7f8f" },
  ];

  /**
   * The reminder times the page and the agent both accept, in the order shown.
   */
  static WHEN_OPTIONS = [
    "this evening",
    "tomorrow morning",
    "tomorrow evening",
    "next week",
  ];

  /**
   * Size limits, in characters, and how many of each item the shelf holds.
   */
  static LIMITS = {
    memoryText: 120,
    reminderText: 100,
    maxMemories: 24,
    maxReminders: 12,
  };

  /**
   * Facts that only the page's HTML shows, worded here so the read action and the
   * shared bridge read return the same text.
   */
  static FACTS = {
    about: "Cocoa's Sweater Shelf is a small static demo page for the Open Agentic Web: a sweater that keeps the memories and reminders you knit into it, for this browser tab only.",
    colors: "Yarn colours: Berry (#8e3b46), Moss (#4f6b4a), Honey (#c98b3a) and Fog (#6f7f8f). Reminders can be knitted for this evening, tomorrow morning, tomorrow evening or next week.",
    demo: "Illustration demo: memories and reminders live only in this tab, are not saved, and no real notification is sent.",
    privacy: "The assistant runs in your browser. Your messages and the page state it reads go only to the LLM provider you choose in AI model settings, with your own key. Nothing is sent to the site's author.",
  };

  /**
   * Find a palette entry by id.
   *
   * :param id: The colour id, such as "berry".
   * :return: The palette entry, or null when the id is unknown.
   */
  static findColor(id) {
    for (const color of ShelfData.PALETTE) {
      if (color.id === id) {
        return color;
      }
    }
    return null;
  }

  /**
   * List the palette ids, for an agent tool's enum.
   *
   * :return: The ids in palette order.
   */
  static paletteIds() {
    return ShelfData.PALETTE.map((color) => color.id);
  }

  /**
   * Tidy visitor text: collapse runs of whitespace and trim the ends.
   *
   * :param value: The value the visitor or the model sent.
   * :return: The tidied string, or null when the value is not a string.
   */
  static cleanText(value) {
    if (typeof value !== "string") {
      return null;
    }
    return value.replace(/\s+/g, " ").trim();
  }

  /**
   * Format a date the way the page shows it, such as "Monday, December 28, 2026".
   *
   * :param now: The date to format.
   * :return: The date in US English.
   */
  static today(now) {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(now);
  }

  /**
   * Format the time of day as HH:MM on a 24-hour clock.
   *
   * :param now: The date to format.
   * :return: Hours and minutes, zero-padded.
   */
  static clock(now) {
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  }
}
