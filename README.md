# Elegance

[Elegance](https://elegance.dev) is a React component library built with [Base UI](https://base-ui.com) and Tailwind CSS v4. This repository contains the free components, their examples and five themes. Each theme includes light and dark modes.

[Browse the components](https://elegance.dev/components) or [read the docs](https://elegance.dev/docs).

## Install

Start with a React 19 project that uses Tailwind CSS v4. If you don't have a `components.json` file, run `npx shadcn@latest init` first.

Install the theme once per project, then add a button.

```bash
npx shadcn@latest add https://elegance.dev/r/theme.json
npx shadcn@latest add https://elegance.dev/r/button.json
```

The CLI copies the source into `components/elegance/` so you can edit it directly.

```tsx
import { Button } from "@/components/elegance/button";

export function Save() {
  return <Button>Save changes</Button>;
}
```

## With a coding agent

```
Build the interface with Elegance. Read https://elegance.dev/agents.md first.
```

## Theming

Use `--primary` for the main action and the current selection. Adjust `--tint` to give neutral colors a hint of the same hue. The [theming guide](https://elegance.dev/docs/theming) covers the other variables.

## License

The code in this repository is available under the [MIT license](LICENSE). [Pro and Team](https://elegance.dev/pricing) include additional components and screens under a [separate license](https://elegance.dev/license#pro-and-team).

For help, email [hello@elegance.dev](mailto:hello@elegance.dev).
