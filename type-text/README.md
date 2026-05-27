# Type Text for Raycast

Type a string into the previously focused macOS window as individual keyboard events instead of pasting it. This is useful for noVNC terminals and other remote consoles that do not accept clipboard paste.

## Commands

- **Type Text**: opens a multiline text-entry form for ordinary visible text.
- **Type Secret Text**: opens a masked field for passwords or other sensitive values.

Submit either form with `⌘` + `Enter`. The command closes Raycast, waits briefly for the prior app to regain focus, and emits keyboard events through macOS CoreGraphics. Newlines in **Type Text** are sent as Return keys and tabs are sent as Tab keys.

## Install locally

1. Open this directory in Terminal.
2. Install dependencies and load the development extension:

   ```sh
   pnpm install
   pnpm run dev
   ```

3. Focus the target input field or noVNC console.
4. Open Raycast, run **Type Text** (or **Type Secret Text**), enter text in the displayed form, and submit it with `⌘` + `Enter`.

After development mode has loaded the extension once, its commands remain available in Raycast. Run `pnpm run dev` again while changing the code.

## Permissions

On first use, macOS may request permission for Raycast to control keyboard input. Enable **Raycast** under:

**System Settings → Privacy & Security → Accessibility**

Text outside the standard US/ANSI shell character set uses a `System Events` fallback and may also require an Automation permission prompt.

## Remote console reliability

The extension preferences include:

- **Focus Delay**: time to allow the previous window to regain focus after Raycast closes. Default: 200 ms.
- **Typing Delay**: delay between keys. Default: 20 ms, which is conservative for remote consoles.

If noVNC loses characters, increase **Typing Delay** to 50 or 100 ms. If characters are typed into the wrong window, increase **Focus Delay**. Standard US/ANSI characters are sent as low-level key events. For uppercase letters and shifted symbols such as `&` and `|`, the extension sends physical Shift-down and Shift-up events around the base key because noVNC forwards key state to the remote guest.

## Limitations

- Text is sent to whichever application becomes focused after Raycast closes; visually confirm the destination before typing secrets.
- **Type Secret Text** hides the argument in Raycast, but it still sends the value through macOS keyboard automation and into the target application.
- Shell punctuation and numbers use standard US/ANSI physical key positions. A guest configured for a different keyboard layout can display different symbols.
- This command types literal printable characters, Return, and Tab; it is not intended to encode arbitrary keyboard shortcut sequences.
