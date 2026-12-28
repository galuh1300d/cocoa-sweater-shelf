// Registers the sweater shelf's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Each action wraps a method or check on App.page, the page object script.js exports, so
// the assistant and the page's own forms share one set of rules.
import { App } from "./script.js";
import { ShelfData } from "./shelf-data.js";

/**
 * Describes the shelf's operations as actions the agents can call.
 *
 * The runtime checks arguments against inputSchema before execute runs, and asks the
 * visitor to confirm "irreversible" actions first. Operations refuse bad input by
 * returning {ok: false, reason, field} and change nothing then.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.addMemoryAction());
    actions.register(SiteActions.knitReminderAction());
  }

  /**
   * Describe the read action that returns the shelf's data and current state.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_shelf_state",
      description: "Read the sweater shelf: today's date and time, the yarn palette (ids, names, hex codes), the reminder times the page accepts, the memories and reminders currently on the sweater, the size limits, the shelf version, and the page's facts (what this demo is, colours and times, privacy). Call it before answering about anything on the shelf, and again in each turn that needs it: the visitor can also use the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.readState,
    };
  }

  /**
   * Return a fresh copy of the shelf state.
   *
   * :return: The page state as plain JSON data.
   */
  static readState() {
    return App.page.getState();
  }

  /**
   * Describe the reversible write that knits a memory onto the sweater.
   *
   * :return: The action definition.
   */
  static addMemoryAction() {
    return {
      name: "add_memory",
      description: "Call it only when the visitor asks to add or knit a memory onto the sweater. Use the visitor's own words for the memory and a colour id from the palette returned by website_get_shelf_state. Returns the new memory and the updated shelf with its version, or ok false with a reason and nothing changed. The visitor can undo it with the Unravel button on the page.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["text", "color"],
        properties: {
          text: {
            type: "string",
            minLength: 1,
            maxLength: ShelfData.LIMITS.memoryText,
            description: "The memory in the visitor's words, at most 120 characters.",
          },
          color: {
            type: "string",
            enum: ShelfData.paletteIds(),
            description: "Yarn colour id from the palette in website_get_shelf_state: berry, moss, honey or fog.",
          },
        },
      },
      execute: SiteActions.addMemory,
    };
  }

  /**
   * Knit a memory through the page's own operation.
   *
   * :param args: The validated arguments with text and color.
   * :return: The updated shelf, or a refusal.
   */
  static addMemory(args) {
    return App.page.addMemory(args.text, args.color);
  }

  /**
   * Describe the irreversible action that knits a reminder onto the shelf.
   *
   * :return: The action definition.
   */
  static knitReminderAction() {
    return {
      name: "knit_reminder",
      description: "Knit one reminder onto the sweater shelf. First get the reminder text and one of the allowed when values. In the turn you call it, first call website_get_shelf_state and wait for its result: this needs the shelf's current version, and results from earlier turns are not kept. The browser asks the visitor to confirm. The site refuses a stale expectedVersion. This is a demo: no notification is sent, and the assistant cannot remove the reminder afterwards. Returns the reminder receipt.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["text", "when", "expectedVersion"],
        properties: {
          text: {
            type: "string",
            minLength: 1,
            maxLength: ShelfData.LIMITS.reminderText,
            description: "What the reminder should say, in the visitor's words, at most 100 characters.",
          },
          when: {
            type: "string",
            enum: ShelfData.WHEN_OPTIONS,
            description: "When the reminder is meant for, exactly one of the four options the page offers.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "The latest shelf version in this turn: from website_get_shelf_state, or from a shelf change made after that read.",
          },
        },
      },
      execute: SiteActions.knitReminder,
    };
  }

  /**
   * Knit a reminder through the page's own operation, after the visitor confirms.
   *
   * :param args: The validated, visitor-confirmed arguments.
   * :return: The reminder receipt, or a refusal.
   */
  static knitReminder(args) {
    return App.page.knitReminder(args);
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
