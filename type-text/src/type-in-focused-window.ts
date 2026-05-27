import { closeMainWindow, getPreferenceValues, PopToRootType, showHUD, showToast, Toast } from "@raycast/api";
import { runAppleScript } from "@raycast/utils";
import { setTimeout as sleep } from "node:timers/promises";

const DEFAULT_FOCUS_DELAY_MS = 200;
const DEFAULT_CHARACTER_DELAY_MS = 20;
const MAX_DELAY_MS = 1_000;

const TYPE_TEXT_JAVASCRIPT = String.raw`
ObjC.import("CoreGraphics");
ObjC.import("Foundation");

const noFlags = 0;
const shiftFlag = $.kCGEventFlagMaskShift;
const plainKeys = {
  9: 48, 10: 36, 13: 36, 32: 49,
  39: 39, 44: 43, 45: 27, 46: 47, 47: 44,
  48: 29, 49: 18, 50: 19, 51: 20, 52: 21,
  53: 23, 54: 22, 55: 26, 56: 28, 57: 25,
  59: 41, 61: 24, 91: 33, 92: 42, 93: 30, 96: 50,
};
const shiftedKeys = {
  33: 18, 34: 39, 35: 20, 36: 21, 37: 23,
  38: 26, 40: 25, 41: 29, 42: 28, 43: 24,
  58: 41, 60: 43, 62: 47, 63: 44, 64: 19,
  94: 22, 95: 27, 123: 33, 124: 42, 125: 30, 126: 50,
};
const letterKeys = {
  a: 0, b: 11, c: 8, d: 2, e: 14, f: 3, g: 5, h: 4, i: 34,
  j: 38, k: 40, l: 37, m: 46, n: 45, o: 31, p: 35, q: 12,
  r: 15, s: 1, t: 17, u: 32, v: 9, w: 13, x: 7, y: 16, z: 6,
};

function pause(seconds) {
  if (seconds > 0) {
    $.NSThread.sleepForTimeInterval(seconds);
  }
}

function postKeyboardEvent(keyCode, keyDown, flags) {
  const event = $.CGEventCreateKeyboardEvent(null, keyCode, keyDown);
  $.CGEventSetFlags(event, flags);
  $.CGEventPost($.kCGHIDEventTap, event);
}

function postKey(keyCode, shifted) {
  if (shifted) {
    // noVNC forwards physical pressed-key state to the guest. A Shift flag on
    // the base key tells the browser about Shift, but does not press Shift in
    // the VM, so '&' becomes '7'. Forward a physical left-Shift pair as well.
    postKeyboardEvent(56, true, shiftFlag);
    pause(0.01);
  }

  const flags = shifted ? shiftFlag : noFlags;
  postKeyboardEvent(keyCode, true, flags);
  postKeyboardEvent(keyCode, false, flags);

  if (shifted) {
    pause(0.01);
    postKeyboardEvent(56, false, noFlags);
  }
}

function emitCharacter(character) {
  const characterCode = character.codePointAt(0);
  const lowerCharacter = character.toLowerCase();

  if (Object.prototype.hasOwnProperty.call(plainKeys, characterCode)) {
    postKey(plainKeys[characterCode], false);
  } else if (Object.prototype.hasOwnProperty.call(shiftedKeys, characterCode)) {
    postKey(shiftedKeys[characterCode], true);
  } else if (Object.prototype.hasOwnProperty.call(letterKeys, lowerCharacter)) {
    postKey(letterKeys[lowerCharacter], character !== lowerCharacter);
  } else {
    Application("System Events").keystroke(character);
  }
}

function run(argv) {
  const inputText = argv[0];
  const typingDelay = Number(argv[1]);

  for (const character of inputText) {
    emitCharacter(character);
    pause(typingDelay);
  }
}
`;

/**
 * Hide Raycast and emit keyboard events into the application that regains focus.
 * CoreGraphics posts hardware-like events rather than clipboard paste actions,
 * which makes this suitable for browser-based VM consoles such as noVNC.
 */
export async function typeInFocusedWindow(text?: string): Promise<void> {
  const normalizedText = text?.replace(/\r\n?/g, "\n");

  if (!normalizedText) {
    await showToast({ style: Toast.Style.Failure, title: "Enter text to type" });
    return;
  }

  const preferences = getPreferenceValues<Preferences>();
  const focusDelayMs = milliseconds(preferences.focusDelay, DEFAULT_FOCUS_DELAY_MS);
  const characterDelayMs = milliseconds(preferences.characterDelay, DEFAULT_CHARACTER_DELAY_MS);

  // Keep a view command alive while Raycast is hidden. PopToRootType.Immediate
  // unloads the submitted form before its delayed keyboard events can type.
  await closeMainWindow({ clearRootSearch: true, popToRootType: PopToRootType.Suspended });
  await sleep(focusDelayMs);

  try {
    await runAppleScript(TYPE_TEXT_JAVASCRIPT, [normalizedText, String(characterDelayMs / 1_000)], {
      language: "JavaScript",
      timeout: typingTimeout(normalizedText.length, characterDelayMs),
    });
  } catch {
    console.error("Unable to emit keystrokes; verify Raycast Accessibility permission.");
    await showHUD("Typing failed — allow Raycast in Accessibility settings");
  }
}

function milliseconds(value: string, fallback: number): number {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 0) {
    return fallback;
  }

  return Math.min(parsed, MAX_DELAY_MS);
}

function typingTimeout(characterCount: number, characterDelayMs: number): number {
  return Math.max(10_000, characterCount * characterDelayMs + 10_000);
}
