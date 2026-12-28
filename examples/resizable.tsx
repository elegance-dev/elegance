import { useState } from "react";
import { FileText, SidebarSimple } from "@phosphor-icons/react";
import { IconButton } from "@/components/elegance/icon-button";
import { Item, ItemContent, ItemGroup, ItemTitle } from "@/components/elegance/item";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/elegance/resizable";
import { ScrollArea } from "@/components/elegance/scroll-area";

export default function ResizableDemo() {
  return (
    <div className="h-52 w-full max-w-160 overflow-clip rounded-xl border border-border bg-card">
      <ResizablePanelGroup>
        <ResizablePanel minSize={25}>
          <ScrollArea aria-label="English text" className="h-full">
            <p lang="en" className="p-5 text-pretty">
              The museum is open every day except Monday. Children under twelve enter free with an adult. Please leave
              large bags in the lockers by the door.
            </p>
          </ScrollArea>
        </ResizablePanel>
        <ResizableHandle aria-label="Width of the English text" />
        <ResizablePanel minSize={25}>
          <ScrollArea aria-label="Portuguese text" className="h-full">
            <p lang="pt" className="p-5 text-pretty">
              O museu abre todos os dias, exceto à segunda-feira. As crianças com menos de doze anos entram sem pagar
              com um adulto. Deixe as malas grandes nos cacifos junto à porta.
            </p>
          </ScrollArea>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

const notes = ["Ticket prices", "Opening hours", "Lockers", "Guided tours", "Access"];

export function CollapsingList() {
  const [collapsed, setCollapsed] = useState(false);
  const [note, setNote] = useState(notes[1]);
  return (
    <div className="grid h-80 w-full max-w-160 grid-rows-[auto_minmax(0,1fr)] overflow-clip rounded-xl border border-border bg-card">
      <header className="flex items-center gap-2 border-b border-divider px-2.5 py-1.5">
        <IconButton
          label={collapsed ? "Show the notes" : "Hide the notes"}
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
        >
          <SidebarSimple className="size-4.5 rtl:-scale-x-100" />
        </IconButton>
        <p className="font-semibold">Texts for the new sign</p>
      </header>
      <ResizablePanelGroup>
        <ResizablePanel
          defaultSize={34}
          minSize="120px"
          maxSize={50}
          collapsible
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
        >
          <ItemGroup variant="plain" size="sm" role="group" aria-label="Notes" className="p-1.5">
            {notes.map((title) => (
              <Item key={title} selected={title === note}>
                <ItemContent>
                  <ItemTitle
                    className="truncate font-medium"
                    render={<button type="button" onClick={() => setNote(title)} />}
                  >
                    {title}
                  </ItemTitle>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        </ResizablePanel>
        <ResizableHandle aria-label="Width of the list of notes" />
        <ResizablePanel>
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize={60} minSize={30} className="px-5 py-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <FileText className="size-4.5 text-muted-foreground" /> {note}
              </h3>
              <p className="mt-2 text-pretty text-muted-foreground">
                Tuesday to Sunday, 10 AM to 6 PM. On the first Friday of the month we stay open until 9 PM.
              </p>
            </ResizablePanel>
            <ResizableHandle aria-label="Text height" />
            <ResizablePanel minSize={20} className="px-5 py-4">
              <p className="text-sm text-muted-foreground">
                Leila Haddad asked if the Friday hours also apply in July.
              </p>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
