import * as React from "react";
import {
  CalendarBlank,
  CaretUpDown,
  ChalkboardTeacher,
  GearSix,
  House,
  Plus,
  SignOut,
  Student,
  Tray,
} from "@phosphor-icons/react";
import { Avatar } from "@/components/elegance/avatar";
import { IconButton } from "@/components/elegance/icon-button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/elegance/item";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/elegance/menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/elegance/sidebar";

const pages = [
  { name: "Home", icon: <House /> },
  { name: "Messages", icon: <Tray />, detail: 6 },
  { name: "Calendar", icon: <CalendarBlank /> },
];

const classes = ["7th grade math", "8th grade math", "9th grade physics"];

const lessons = [
  { time: "08:30", name: "Fractions and ratios", room: "Room 12", students: 24 },
  { time: "10:15", name: "Test: linear equations", room: "Room 12", students: 26 },
  { time: "13:00", name: "Homework hour", room: "Library", students: 11 },
];

export default function SidebarDemo() {
  const [page, setPage] = React.useState("8th grade math");
  const row = (name: string) => ({
    active: page === name,
    href: "#page",
    onClick: () => setPage(name),
  });
  return (
    <SidebarProvider className="h-140 min-h-0 overflow-clip rounded-xl border border-border">
      <Sidebar>
        <SidebarHeader>
          <SidebarMenuButton
            href="#school"
            icon={<Avatar decorative name="Linden School" />}
            description="Spring term 2027"
          >
            Linden School
          </SidebarMenuButton>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {pages.map(({ name, icon, detail }) => (
                <SidebarMenuItem key={name}>
                  <SidebarMenuButton icon={icon} detail={detail} {...row(name)}>
                    {name}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup
            label="Teaching"
            action={
              <IconButton label="Add a class" size="sm">
                <Plus weight="bold" className="size-3.5" />
              </IconButton>
            }
          >
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuSub
                  label="My classes"
                  icon={<ChalkboardTeacher />}
                  active={classes.includes(page)}
                  defaultOpen
                >
                  {classes.map((name) => (
                    <SidebarMenuItem key={name}>
                      <SidebarMenuButton {...row(name)}>{name}</SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenuSub>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton icon={<Student />} detail={61} {...row("Students")}>
                  Students
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <Menu>
            <MenuTrigger
              render={
                <SidebarMenuButton
                  render={<button type="button" />}
                  icon={<Avatar decorative name="Noor Aziz" src="/demo/person-3.svg" />}
                  description="Math and physics"
                  detail={<CaretUpDown weight="bold" className="me-1.5 size-3.5" />}
                >
                  Noor Aziz
                </SidebarMenuButton>
              }
            />
            <MenuContent side="top" detached>
              <MenuItem>
                <GearSix className="size-4.5" /> Settings
              </MenuItem>
              <MenuItem>
                <SignOut className="size-4.5" /> Sign out
              </MenuItem>
            </MenuContent>
          </Menu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="overflow-y-auto bg-background">
        <header className="flex h-15 shrink-0 items-center gap-2 border-b border-border px-2.5">
          <SidebarTrigger />
          <h1 className="text-lg font-semibold">{page}</h1>
        </header>
        <div className="grid gap-3 p-5">
          <h2 className="font-semibold">Thursday, January 14</h2>
          <ItemGroup>
            {lessons.map((lesson) => (
              <Item key={lesson.time}>
                <ItemContent>
                  <ItemTitle>{lesson.name}</ItemTitle>
                  <ItemDescription>
                    {lesson.room}, {lesson.students} students
                  </ItemDescription>
                </ItemContent>
                <ItemActions className="text-muted-foreground tabular-nums">{lesson.time}</ItemActions>
              </Item>
            ))}
          </ItemGroup>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

const sections = {
  "Your account": ["Profile", "Sign-in", "Notifications"],
  Museum: ["Opening hours", "Ticket prices", "Members", "Rooms and floors"],
};

export function ClosesFully() {
  const [page, setPage] = React.useState("Opening hours");
  return (
    <SidebarProvider
      storageKey={null}
      className="h-110 min-h-0 overflow-clip rounded-xl border border-border [--sidebar-width:14rem]"
    >
      <Sidebar collapse="hide" label="Settings">
        <SidebarContent aria-label="Settings">
          {Object.entries(sections).map(([label, names]) => (
            <SidebarGroup key={label} label={label}>
              <SidebarMenu>
                {names.map((name) => (
                  <SidebarMenuItem key={name}>
                    <SidebarMenuButton href="#settings" active={page === name} onClick={() => setPage(name)}>
                      {name}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="bg-background">
        <header className="flex h-15 shrink-0 items-center gap-2 border-b border-border px-2.5">
          <SidebarTrigger />
          <h1 className="text-lg font-semibold">{page}</h1>
        </header>
        <p className="p-5 text-pretty text-muted-foreground">
          Changes show on the website and on the screens at the entrance within a minute.
        </p>
      </SidebarInset>
    </SidebarProvider>
  );
}
