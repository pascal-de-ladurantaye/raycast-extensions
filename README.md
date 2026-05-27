# Raycast extensions

Personal Raycast extensions by Pascal de Ladurantaye.

## Extensions

| Extension | Description | Platform |
| --- | --- | --- |
| [Type Text](./type-text) | Types text into the previously focused window using keyboard events, for noVNC and other consoles where paste does not work. | macOS |

## Development

Each extension is a standalone Raycast project. To work on Type Text locally:

```sh
cd type-text
pnpm install
pnpm run lint
pnpm run build
pnpm run dev
```

`pnpm run dev` loads the local development extension into Raycast and watches for changes.

## License

Released under the [MIT License](./LICENSE).
