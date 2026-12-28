// Cocoa's Sweater Shelf: the page, its state and its operations.
// The page's own forms and buttons, and the assistant (site-actions.js and site.js),
// call the same methods on App.page, so both follow one set of rules.
import { ShelfData } from "./shelf-data.js";

/**
 * Runs the sweater shelf page and keeps its state in page memory.
 *
 * One instance, App.page, exists per page. Its operations check their whole input first,
 * refuse by returning {ok: false, reason, field} and change nothing then. Everything
 * lives in this browser tab: reloading clears the shelf.
 */
export class App {
  /**
   * The yarn colours, reminder times and limits, shared with the bridge.
   */
  static PALETTE = ShelfData.PALETTE;
  static WHEN_OPTIONS = ShelfData.WHEN_OPTIONS;
  static LIMITS = ShelfData.LIMITS;

  /**
   * The page object that the page, site-actions.js and site.js share. Set once below.
   */
  static page = null;

  /**
   * Form elements that already have their submit handler, so bind() adds it once.
   */
  static boundForms = new WeakSet();

  /**
   * A fixed clock for tests, as a date-time string such as "2026-12-28T08:45:00", or
   * null for the real clock.
   */
  static fixedNow = null;

  /**
   * Find the page's elements and start with an empty shelf.
   */
  constructor() {
    // Each memory: {id, text, color, colorName, hex, createdAt}.
    this.memories = [];
    // Each reminder: {id, text, when, createdAt}.
    this.reminders = [];
    // Goes up on every change, so a reminder never uses a shelf the visitor did not see.
    this.version = 0;
    this.memorySeq = 0;
    this.reminderSeq = 0;
    this.memoryForm = document.querySelector("#memory-form");
    this.memoryInput = document.querySelector("#memory-input");
    this.memoryColor = document.querySelector("#memory-color");
    this.memoryStatus = document.querySelector("#memory-status");
    this.memoryList = document.querySelector("#memories-list");
    this.memoryEmpty = document.querySelector("#memories-empty");
    this.memoryCount = document.querySelector("#memory-count");
    this.reminderForm = document.querySelector("#reminder-form");
    this.reminderInput = document.querySelector("#reminder-input");
    this.reminderWhen = document.querySelector("#reminder-when");
    this.reminderStatus = document.querySelector("#reminder-status");
    this.reminderList = document.querySelector("#reminders-list");
    this.reminderEmpty = document.querySelector("#reminders-empty");
    this.reminderCount = document.querySelector("#reminder-count");
    this.bind();
    this.render();
  }

  /**
   * Return the current time, or the fixed test clock when one is set.
   *
   * :return: The current date and time.
   */
  static now() {
    return App.fixedNow === null ? new Date() : new Date(App.fixedNow);
  }

  /**
   * Today's date as the page shows it, such as "Monday, December 28, 2026".
   */
  static today() {
    return ShelfData.today(App.now());
  }

  /**
   * The current time of day as HH:MM on a 24-hour clock.
   */
  static clock() {
    return ShelfData.clock(App.now());
  }

  /**
   * Build a refusal: nothing changed, and the reason says what to fix.
   *
   * :param reason: What the visitor or the model needs to know.
   * :param field: The argument that caused the refusal, when one does.
   * :return: The refusal object.
   */
  static refusal(reason, field) {
    return field ? { ok: false, reason: reason, field: field } : { ok: false, reason: reason };
  }

  /**
   * List the palette ids the page accepts.
   *
   * :return: The colour ids.
   */
  paletteIds() {
    return ShelfData.paletteIds();
  }

  /**
   * Describe one memory or reminder for the page's status line.
   *
   * :param key: "memory" or "reminder".
   * :param result: The ok result from an operation.
   * :return: The message shown next to the form.
   */
  static successMessage(key, result) {
    if (key === "memory") {
      return `Knitted "${result.memory.text}" in ${result.memory.colorName} onto the sweater.`;
    }
    return `Knitted a reminder for ${result.reminder.when}: "${result.reminder.text}". This is a demo, so no notification will be sent.`;
  }

  /**
   * Show a message in one of the page's form status lines.
   *
   * :param element: The status element.
   * :param message: The text to show.
   */
  static say(element, message) {
    element.textContent = message;
  }

  /**
   * Tell the page whether a list is empty and what its count is.
   *
   * :param list: The list element.
   * :param items: The items to show as cards.
   * :param empty: The element shown when there are no items.
   * :param count: The count element.
   * :param limit: The most items the shelf holds.
   */
  static fillList(list, items, empty, count, limit) {
    list.replaceChildren(...items);
    empty.hidden = items.length > 0;
    count.textContent = `${items.length} / ${limit}`;
  }

  /**
   * Draw the shelf: the memory cards, the reminder cards, the empty notes and the counts.
   */
  render() {
    const memories = this.memories.map((memory) => this.memoryCard(memory));
    App.fillList(this.memoryList, memories, this.memoryEmpty, this.memoryCount, App.LIMITS.maxMemories);
    const reminders = this.reminders.map((reminder) => this.reminderCard(reminder));
    App.fillList(this.reminderList, reminders, this.reminderEmpty, this.reminderCount, App.LIMITS.maxReminders);
  }

  /**
   * Build one memory card, with a colour swatch and an Unravel button.
   *
   * :param memory: The memory record.
   * :return: The card element.
   */
  memoryCard(memory) {
    const card = document.createElement("article");
    card.className = "card memory-card";
    card.setAttribute("style", `--swatch: ${memory.hex}`);
    const swatch = document.createElement("span");
    swatch.className = "swatch";
    swatch.setAttribute("aria-hidden", "true");
    const text = document.createElement("p");
    text.className = "card-text";
    text.textContent = memory.text;
    const meta = document.createElement("p");
    meta.className = "card-meta";
    meta.textContent = `${memory.colorName} · knitted ${memory.createdAt}`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "card-remove";
    remove.textContent = "Unravel";
    remove.setAttribute("aria-label", `Unravel memory: ${memory.text}`);
    remove.addEventListener("click", () => {
      const result = this.removeMemory(memory.id);
      App.say(this.memoryStatus, result.ok ? `Unraveled "${memory.text}".` : result.reason);
    });
    card.append(swatch, text, meta, remove);
    return card;
  }

  /**
   * Build one reminder card.
   *
   * :param reminder: The reminder record.
   * :return: The card element.
   */
  reminderCard(reminder) {
    const card = document.createElement("article");
    card.className = "card reminder-card";
    const text = document.createElement("p");
    text.className = "card-text";
    text.textContent = reminder.text;
    const meta = document.createElement("p");
    meta.className = "card-meta";
    meta.textContent = `${reminder.when} · knitted ${reminder.createdAt} · demo only`;
    const untie = document.createElement("button");
    untie.type = "button";
    untie.className = "card-remove";
    untie.textContent = "Untie";
    untie.setAttribute("aria-label", `Untie reminder: ${reminder.text}`);
    untie.addEventListener("click", () => {
      const result = this.removeReminder(reminder.id);
      App.say(this.reminderStatus, result.ok ? `Untied the reminder "${reminder.text}".` : result.reason);
    });
    card.append(text, meta, untie);
    return card;
  }

  /**
   * Connect the page's own forms, buttons and links to the same operations the
   * assistant calls. Runs in a browser and in the DOM stand-in the tests use.
   * Handlers are attached once per form and always act on the current App.page,
   * so creating a fresh page object (as the tests do) never stacks listeners.
   */
  bind() {
    if (!App.boundForms.has(this.memoryForm)) {
      App.boundForms.add(this.memoryForm);
      this.memoryForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const page = App.page || this;
        const result = page.addMemory(page.memoryInput.value, page.memoryColor.value);
        if (result.ok) {
          page.memoryInput.value = "";
          App.say(page.memoryStatus, App.successMessage("memory", result));
        } else {
          App.say(page.memoryStatus, result.reason);
        }
      });
    }
    if (!App.boundForms.has(this.reminderForm)) {
      App.boundForms.add(this.reminderForm);
      this.reminderForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const page = App.page || this;
        const result = page.knitReminder({
          text: page.reminderInput.value,
          when: page.reminderWhen.value,
          expectedVersion: page.version,
        });
        if (result.ok) {
          page.reminderInput.value = "";
          App.say(page.reminderStatus, App.successMessage("reminder", result));
        } else {
          App.say(page.reminderStatus, result.reason);
        }
      });
    }
  }

  /**
   * Return the shelf's data and current state, with plain copies so callers cannot
   * change the page.
   */
  getState() {
    return {
      today: App.today(),
      now: App.clock(),
      version: this.version,
      palette: App.PALETTE.map((color) => ({ id: color.id, name: color.name, hex: color.hex })),
      whenOptions: [...App.WHEN_OPTIONS],
      memories: this.memories.map((memory) => ({ ...memory })),
      reminders: this.reminders.map((reminder) => ({ ...reminder })),
      limits: { ...App.LIMITS },
      pageFacts: { ...ShelfData.FACTS },
    };
  }

  /**
   * Check a memory before adding it.
   *
   * :param text: The memory in the visitor's words.
   * :param color: A palette id.
   * :return: The tidied text and colour, or a refusal.
   */
  checkMemory(text, color) {
    const colorInfo = ShelfData.findColor(color);
    if (!colorInfo) {
      return App.refusal("Choose a yarn colour from the palette: berry, moss, honey or fog.", "color");
    }
    const cleaned = ShelfData.cleanText(text);
    if (cleaned === null || cleaned === "") {
      return App.refusal("Write a few words for the memory first.", "text");
    }
    if (cleaned.length > App.LIMITS.memoryText) {
      return App.refusal(`Keep the memory to ${App.LIMITS.memoryText} characters or fewer (it is ${cleaned.length}).`, "text");
    }
    if (this.memories.length >= App.LIMITS.maxMemories) {
      return App.refusal(`The sweater already holds ${App.LIMITS.maxMemories} memories. Unravel one on the page to make room.`);
    }
    return { ok: true, text: cleaned, color: colorInfo.id };
  }

  /**
   * Knit one memory onto the visible sweater.
   *
   * :param text: The memory in the visitor's words.
   * :param color: A palette id.
   * :return: The new memory and shelf, or a refusal that changed nothing.
   */
  addMemory(text, color) {
    const check = this.checkMemory(text, color);
    if (!check.ok) {
      return check;
    }
    const colorInfo = ShelfData.findColor(check.color);
    this.memorySeq += 1;
    const memory = {
      id: `memory-${this.memorySeq}`,
      text: check.text,
      color: colorInfo.id,
      colorName: colorInfo.name,
      hex: colorInfo.hex,
      createdAt: App.today(),
    };
    this.memories.push(memory);
    this.version += 1;
    this.render();
    return {
      ok: true,
      memory: { ...memory },
      memories: this.memories.map((entry) => ({ ...entry })),
      version: this.version,
    };
  }

  /**
   * Unravel one memory from the page. Only this page's own button calls it; the
   * assistant has no remove tool.
   *
   * :param id: The memory id, such as "memory-1".
   * :return: The removed id and the updated shelf, or a refusal.
   */
  removeMemory(id) {
    const index = this.memories.findIndex((memory) => memory.id === id);
    if (index === -1) {
      return App.refusal("That memory is no longer on the sweater.", "id");
    }
    this.memories.splice(index, 1);
    this.version += 1;
    this.render();
    return {
      ok: true,
      removed: id,
      memories: this.memories.map((entry) => ({ ...entry })),
      version: this.version,
    };
  }

  /**
   * Untie one reminder from the page. Only this page's own button calls it; the
   * assistant has no remove tool.
   *
   * :param id: The reminder id, such as "reminder-1".
   * :return: The removed id and the updated shelf, or a refusal.
   */
  removeReminder(id) {
    const index = this.reminders.findIndex((reminder) => reminder.id === id);
    if (index === -1) {
      return App.refusal("That reminder is no longer on the shelf.", "id");
    }
    this.reminders.splice(index, 1);
    this.version += 1;
    this.render();
    return {
      ok: true,
      removed: id,
      reminders: this.reminders.map((entry) => ({ ...entry })),
      version: this.version,
    };
  }

  /**
   * Check a reminder before knitting it. The same check runs for the page's form, the
   * assistant's tool and the confirmation dialog's details.
   *
   * :param args: The reminder text, the when option and the expected shelf version.
   * :return: The tidied text and when value, or a refusal.
   */
  checkReminder(args) {
    const input = args || {};
    const cleaned = ShelfData.cleanText(input.text);
    if (cleaned === null || cleaned === "") {
      return App.refusal("Write what the reminder should say.", "text");
    }
    if (cleaned.length > App.LIMITS.reminderText) {
      return App.refusal(`Keep the reminder to ${App.LIMITS.reminderText} characters or fewer (it is ${cleaned.length}).`, "text");
    }
    if (!App.WHEN_OPTIONS.includes(input.when)) {
      return App.refusal(`Choose one of the reminder times the page offers: ${App.WHEN_OPTIONS.join(", ")}.`, "when");
    }
    if (this.reminders.length >= App.LIMITS.maxReminders) {
      return App.refusal(`The shelf already holds ${App.LIMITS.maxReminders} reminders. Untie one on the page to make room.`);
    }
    if (input.expectedVersion !== this.version) {
      return App.refusal(`The shelf changed since it was read: the current version is ${this.version}. Read the shelf again and retry.`, "expectedVersion");
    }
    return { ok: true, text: cleaned, when: input.when };
  }

  /**
   * Knit one reminder onto the visible shelf. The agent's tool asks the visitor to
   * confirm before calling this; the page's own form calls it directly.
   *
   * :param args: The reminder text, the when option and the expected shelf version.
   * :return: The reminder receipt, or a refusal that changed nothing.
   */
  knitReminder(args) {
    const check = this.checkReminder(args);
    if (!check.ok) {
      return check;
    }
    this.reminderSeq += 1;
    const reminder = {
      id: `reminder-${this.reminderSeq}`,
      text: check.text,
      when: check.when,
      createdAt: App.today(),
    };
    this.reminders.push(reminder);
    this.version += 1;
    this.render();
    return {
      ok: true,
      reminder: { ...reminder },
      reminders: this.reminders.map((entry) => ({ ...entry })),
      version: this.version,
    };
  }
}

// One page object per page, shared by the page script, site-actions.js and site.js.
if (typeof document !== "undefined") {
  App.page = new App();
}
