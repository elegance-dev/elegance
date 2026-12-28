import * as React from "react";
import { Baby, Barbell, PersonSimpleRun, SwimmingPool } from "@phosphor-icons/react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuFeature,
  NavigationMenuGroup,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/elegance/navigation-menu";

export default function NavigationMenuDemo() {
  return (
    <div className="flex min-h-96 w-full max-w-160 items-start">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Classes</NavigationMenuTrigger>
            <NavigationMenuContent className="w-140">
              <NavigationMenuGroup columns={2}>
                <NavigationMenuLink href="#swim" icon={<SwimmingPool />} description="Lanes, lessons and aqua fit">
                  Swimming
                </NavigationMenuLink>
                <NavigationMenuLink href="#strength" icon={<Barbell />} description="Small groups with a coach">
                  Strength
                </NavigationMenuLink>
                <NavigationMenuLink href="#running" icon={<PersonSimpleRun />} description="Three evenings a week">
                  Running club
                </NavigationMenuLink>
                <NavigationMenuLink href="#kids" icon={<Baby />} description="Ages 3 to 12, all levels">
                  Children
                </NavigationMenuLink>
              </NavigationMenuGroup>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Clubs</NavigationMenuTrigger>
            <NavigationMenuContent className="w-56">
              <NavigationMenuGroup>
                <NavigationMenuLink href="#harbor">Harbor Street</NavigationMenuLink>
                <NavigationMenuLink href="#station" active>
                  Old Station
                </NavigationMenuLink>
                <NavigationMenuLink href="#riverside">Riverside</NavigationMenuLink>
              </NavigationMenuGroup>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#prices">Prices</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}

export function WideInBar() {
  const bar = React.useRef<HTMLDivElement>(null);
  return (
    <div className="min-h-104 w-full">
      <div
        ref={bar}
        className="flex w-full items-center gap-4 rounded-xl border border-border bg-card p-1.75 ps-4.5 data-joined:bg-popover max-sm:flex-wrap"
      >
        <a href="#home" className="focus-ring rounded-sm text-lg font-semibold whitespace-nowrap">
          Alder House
        </a>
        <NavigationMenu anchor={bar} aria-label="Shop">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Rooms</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuGroup title="By room">
                  <NavigationMenuLink href="#living" image="/demo/living-room.svg" description="Sofas, lamps, rugs">
                    Living room
                  </NavigationMenuLink>
                  <NavigationMenuLink href="#kitchen" image="/demo/kitchen.svg" description="Tables, stools, storage">
                    Kitchen
                  </NavigationMenuLink>
                  <NavigationMenuLink href="#bedroom" image="/demo/bedroom.svg" description="Beds, linen, chests">
                    Bedroom
                  </NavigationMenuLink>
                </NavigationMenuGroup>
                <NavigationMenuGroup title="Shop all">
                  <NavigationMenuLink href="#new">New this month</NavigationMenuLink>
                  <NavigationMenuLink href="#lighting">Lighting</NavigationMenuLink>
                  <NavigationMenuLink href="#vases">Vases and pots</NavigationMenuLink>
                  <NavigationMenuLink href="#outlet">Last pieces</NavigationMenuLink>
                </NavigationMenuGroup>
                <NavigationMenuFeature
                  href="#winter"
                  image="/demo/chair.svg"
                  title="The oak side chair"
                  description="Made in Porto, back in stock"
                />
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Services</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuGroup columns={3}>
                  <NavigationMenuLink href="#delivery" description="To your door in 3 to 5 days">
                    Delivery
                  </NavigationMenuLink>
                  <NavigationMenuLink href="#assembly" description="We build it and take the boxes">
                    Assembly
                  </NavigationMenuLink>
                  <NavigationMenuLink href="#repairs" description="New seats, legs and finishes">
                    Repairs
                  </NavigationMenuLink>
                </NavigationMenuGroup>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#journal">Journal</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </div>
  );
}

export function OpensByClick() {
  return (
    <div className="flex min-h-56 w-full max-w-160 items-start">
      <NavigationMenu openOnHover={false} aria-label="City office">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Permits</NavigationMenuTrigger>
            <NavigationMenuContent className="w-60">
              <NavigationMenuGroup>
                <NavigationMenuLink href="#parking">Resident parking</NavigationMenuLink>
                <NavigationMenuLink href="#building">Construction</NavigationMenuLink>
                <NavigationMenuLink href="#events">Street events</NavigationMenuLink>
              </NavigationMenuGroup>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Waste and recycling</NavigationMenuTrigger>
            <NavigationMenuContent className="w-60">
              <NavigationMenuGroup>
                <NavigationMenuLink href="#days">Pickup days</NavigationMenuLink>
                <NavigationMenuLink href="#bulky">Pick up a large item</NavigationMenuLink>
              </NavigationMenuGroup>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}
