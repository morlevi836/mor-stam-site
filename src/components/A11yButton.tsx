"use client";

import { openA11yMenu } from "./A11yMenu";

/** Footer button that opens the accessibility menu (the floating button is hidden on phones) */
export function A11yButton() {
  return (
    <button type="button" onClick={openA11yMenu} className="font-semibold text-gold-light underline-offset-4 hover:text-parchment hover:underline">
      ♿ הגדרות נגישות
    </button>
  );
}
