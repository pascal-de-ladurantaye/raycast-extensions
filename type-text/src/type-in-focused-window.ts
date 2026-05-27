import { closeMainWindow, getPreferenceValues, PopToRootType, showHUD, showToast, Toast } from "@raycast/api";
import { runAppleScript } from "@raycast/utils";
import { setTimeout as sleep } from "node:timers/promises";

const DEFAULT_FOCUS_DELAY_MS = 200;
const DEFAULT_CHARACTER_DELAY_MS = 20;
const MAX_DELAY_MS = 1_000;

const TYPE_TEXT_APPLESCRIPT = `
on emitCharacter(characterText)
  set characterCode to id of characterText

  tell application "System Events"
    -- noVNC reliably receives physical key-code events for shell punctuation,
    -- while keystroke "-" and similar character events can be silently dropped.
    -- These mappings represent a standard US/ANSI keyboard layout.
    if characterCode is 10 or characterCode is 13 then
      key code 36
    else if characterCode is 9 then
      key code 48
    else if characterCode is 32 then
      key code 49
    else if characterCode is 45 then
      key code 27
    else if characterCode is 61 then
      key code 24
    else if characterCode is 91 then
      key code 33
    else if characterCode is 93 then
      key code 30
    else if characterCode is 92 then
      key code 42
    else if characterCode is 59 then
      key code 41
    else if characterCode is 39 then
      key code 39
    else if characterCode is 44 then
      key code 43
    else if characterCode is 46 then
      key code 47
    else if characterCode is 47 then
      key code 44
    else if characterCode is 96 then
      key code 50
    else if characterCode is 49 then
      key code 18
    else if characterCode is 50 then
      key code 19
    else if characterCode is 51 then
      key code 20
    else if characterCode is 52 then
      key code 21
    else if characterCode is 53 then
      key code 23
    else if characterCode is 54 then
      key code 22
    else if characterCode is 55 then
      key code 26
    else if characterCode is 56 then
      key code 28
    else if characterCode is 57 then
      key code 25
    else if characterCode is 48 then
      key code 29
    else if characterCode is 95 then
      key code 27 using {shift down}
    else if characterCode is 43 then
      key code 24 using {shift down}
    else if characterCode is 123 then
      key code 33 using {shift down}
    else if characterCode is 125 then
      key code 30 using {shift down}
    else if characterCode is 124 then
      key code 42 using {shift down}
    else if characterCode is 58 then
      key code 41 using {shift down}
    else if characterCode is 34 then
      key code 39 using {shift down}
    else if characterCode is 60 then
      key code 43 using {shift down}
    else if characterCode is 62 then
      key code 47 using {shift down}
    else if characterCode is 63 then
      key code 44 using {shift down}
    else if characterCode is 126 then
      key code 50 using {shift down}
    else if characterCode is 33 then
      key code 18 using {shift down}
    else if characterCode is 64 then
      key code 19 using {shift down}
    else if characterCode is 35 then
      key code 20 using {shift down}
    else if characterCode is 36 then
      key code 21 using {shift down}
    else if characterCode is 37 then
      key code 23 using {shift down}
    else if characterCode is 94 then
      key code 22 using {shift down}
    else if characterCode is 38 then
      key code 26 using {shift down}
    else if characterCode is 42 then
      key code 28 using {shift down}
    else if characterCode is 40 then
      key code 25 using {shift down}
    else if characterCode is 41 then
      key code 29 using {shift down}
    else
      keystroke characterText
    end if
  end tell
end emitCharacter

on run argv
  set inputText to item 1 of argv
  set typingDelay to (item 2 of argv) as real

  repeat with inputCharacter in characters of inputText
    my emitCharacter(contents of inputCharacter)
    if typingDelay > 0 then delay typingDelay
  end repeat
end run
`;

/**
 * Hide Raycast and emit keyboard events into the application that regains focus.
 * System Events intentionally types rather than using a clipboard paste action,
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
  // unloads the submitted form before its delayed AppleScript can type.
  await closeMainWindow({ clearRootSearch: true, popToRootType: PopToRootType.Suspended });
  await sleep(focusDelayMs);

  try {
    await runAppleScript(TYPE_TEXT_APPLESCRIPT, [normalizedText, String(characterDelayMs / 1_000)], {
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
