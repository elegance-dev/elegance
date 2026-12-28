import { Card } from "@/components/elegance/card";
import { ThemeMenu, ThemeSwitcher, useTheme } from "@/components/elegance/theme-switcher";

export default function ThemeSwitcherDemo() {
  const { theme, setTheme } = useTheme();
  return (
    <Card className="w-full max-w-120 flex-row flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4">
      <div>
        <p className="font-semibold">Theme</p>
        <p className="text-sm text-muted-foreground">Saved in this browser</p>
      </div>
      <ThemeSwitcher value={theme} onValueChange={setTheme} />
    </Card>
  );
}

export function InHeader() {
  const { theme, setTheme } = useTheme();
  return (
    <Card className="h-14 w-full max-w-120 flex-row items-center justify-between ps-5 pe-2">
      <p className="font-semibold">Night Sky Society</p>
      <ThemeMenu value={theme} onValueChange={setTheme} />
    </Card>
  );
}

export function InFooter() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="flex w-full max-w-120 items-center justify-between gap-4 border-t border-border pt-3 text-sm text-muted-foreground">
      <p>Open every clear Friday from 8 PM</p>
      <ThemeSwitcher compact value={theme} onValueChange={setTheme} />
    </div>
  );
}
