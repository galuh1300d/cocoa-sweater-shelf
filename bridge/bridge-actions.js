// The actions this site shares with other agent sites, through its action bridge.
// The build names this file in bridge/agent-manifest.json. When another site's assistant
// calls this site's network, the bridge loads it in a hidden frame on this site's origin,
// which has no page. Only the names in the manifest's "actions.agentTools" reach a
// partner's agents.
//
// The bridge frame has no sweater shelf page and cannot see what a visitor knitted into
// their own tab. So it shares only the public facts: palette, reminder times, limits and
// the page's demo and privacy notes. No write is shared with other sites.
import { ShelfData } from "../shelf-data.js";

/**
 * Shares this site's public read with the other agent sites that call its network.
 */
class BridgeActions {
  /**
   * Every site on the web may call this read: it returns only what the public page
   * already shows, never a visitor's memories or reminders.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared read with the bridge's registry.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
  }

  /**
   * Describe the shared read of the sweater shelf's public facts.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_shelf_state",
      description: "Read the public facts of Cocoa's Sweater Shelf: today's date and time, the yarn palette (ids, names, hex codes), the reminder times the page accepts, the size limits, and the page's demo and privacy notes. A visitor's own memories and reminders stay in their tab and are not visible here. Changes nothing. Call it before answering about the palette, the reminder times or what this demo is.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.readState,
    };
  }

  /**
   * Return the shelf's public facts and the current date and time.
   *
   * :return: The shared read result.
   */
  static readState() {
    const now = new Date();
    return {
      today: ShelfData.today(now),
      now: ShelfData.clock(now),
      palette: ShelfData.PALETTE.map((color) => ({ id: color.id, name: color.name, hex: color.hex })),
      whenOptions: [...ShelfData.WHEN_OPTIONS],
      limits: { ...ShelfData.LIMITS },
      pageFacts: { ...ShelfData.FACTS },
      note: "Shared public read for another agent site. Memories and reminders knitted in a visitor's tab stay in that tab.",
    };
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
