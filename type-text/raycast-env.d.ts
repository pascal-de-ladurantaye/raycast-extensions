/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** Focus Delay - How long to wait after hiding Raycast before typing into the restored window. */
  "focusDelay": "0" | "100" | "200" | "500" | "1000",
  /** Typing Delay - Delay between emitted keystrokes. Increase this if a remote console drops characters. */
  "characterDelay": "0" | "5" | "10" | "20" | "50" | "100"
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `type-text` command */
  export type TypeText = ExtensionPreferences & {}
  /** Preferences accessible in the `type-secret-text` command */
  export type TypeSecretText = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `type-text` command */
  export type TypeText = {}
  /** Arguments passed to the `type-secret-text` command */
  export type TypeSecretText = {}
}

