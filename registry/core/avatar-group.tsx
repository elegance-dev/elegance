"use client";

import * as React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { Avatar } from "@/components/elegance/avatar";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/elegance/item";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/elegance/popover";
import { Tooltip } from "@/components/elegance/tooltip";
import { useText } from "@/components/elegance/translation";
import { fill } from "@/components/elegance/words";
import { cn } from "@/lib/utils";

export type AvatarGroupPerson = {
  name: string;
  src?: string;
  /** A role or an address. Shown under the name. */
  detail?: string;
};

export type AvatarGroupProps<Person extends AvatarGroupPerson> = Omit<React.ComponentProps<"ul">, "onSelect"> & {
  /** Says who these people are, such as "People on this order". */
  "aria-label": string;
  people: Person[];
  /** The rest is folded into one cell that lists them. */
  max?: number;
  size?: "sm" | "md";
  /** Leaves out the outline, for table rows and other tight places. */
  plain?: boolean;
  /** Makes every person a button. */
  onSelect?: (person: Person) => void;
  /** Names the cell that lists the rest, with `{count}`. */
  moreLabel?: string;
};

/** Children are added as further cells, such as an `AvatarGroupButton` to invite someone. */
export function AvatarGroup<Person extends AvatarGroupPerson>({
  people,
  max = 4,
  size = "md",
  plain = false,
  onSelect,
  moreLabel: ownMoreLabel,
  className,
  children,
  ...props
}: AvatarGroupProps<Person>) {
  const moreLabel = useText("{count} more people", ownMoreLabel);
  // One person left over takes the place of the "+1" cell.
  const shown = people.length > max + 1 ? people.slice(0, max) : people;
  const rest = people.slice(shown.length);
  const avatar = size === "sm" ? "xs" : "sm";
  const picture = (person: Person, decorative = false) => (
    <Avatar name={person.name} src={person.src} size={avatar} decorative={decorative} />
  );

  return (
    <ul
      data-size={size}
      data-plain={plain || undefined}
      className={cn(
        "inline-flex max-w-full align-middle",
        plain ? "items-center gap-1" : "rounded-lg border border-border bg-card *:border-divider *:not-first:border-s",
        className,
      )}
      {...props}
    >
      {shown.map((person, index) => (
        <li key={index} className="group/cell flex">
          {onSelect ? (
            <AvatarGroupButton
              label={person.detail ? `${person.name}, ${person.detail}` : person.name}
              tooltip={person.name}
              detail={person.detail}
              onClick={() => onSelect(person)}
            >
              {picture(person, true)}
            </AvatarGroupButton>
          ) : (
            <Tooltip content={person.name} detail={person.detail}>
              <span className={cell}>{picture(person)}</span>
            </Tooltip>
          )}
        </li>
      ))}
      {rest.length > 0 && (
        <li className="group/cell flex">
          <Popover>
            <PopoverTrigger
              openOnHover
              closeDelay={80}
              aria-label={fill(moreLabel, { count: rest.length })}
              className={cn(cell, button, "aria-expanded:bg-accent aria-expanded:hover:bg-accent")}
            >
              +{rest.length}
            </PopoverTrigger>
            <PopoverContent
              detached
              className="scroll-thin max-h-72 w-60 overflow-y-auto p-1"
              aria-label={fill(moreLabel, { count: rest.length })}
            >
              <ItemGroup variant="plain" size="sm">
                {rest.map((person, index) => (
                  <Item key={index}>
                    <ItemMedia>
                      <Avatar name={person.name} src={person.src} size="sm" decorative />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle
                        className="font-medium"
                        render={onSelect && <PopoverClose onClick={() => onSelect(person)} />}
                      >
                        {person.name}
                      </ItemTitle>
                      {person.detail && <ItemDescription>{person.detail}</ItemDescription>}
                    </ItemContent>
                  </Item>
                ))}
              </ItemGroup>
            </PopoverContent>
          </Popover>
        </li>
      )}
      {React.Children.map(children, (child) => child && <li className="group/cell flex">{child}</li>)}
    </ul>
  );
}

const cell =
  "relative grid h-9.5 w-10 place-items-center in-data-[size=sm]:h-7.5 in-data-[size=sm]:w-8 in-data-plain:h-auto! in-data-plain:w-auto!";

const button = cn(
  "focus-seam cursor-pointer text-sm font-semibold text-muted-foreground tabular-nums transition-[background-color,color] duration-140 select-none after:absolute hover:bg-accent hover:text-foreground active:bg-accent-press in-data-[size=sm]:text-xs [&>svg]:size-4",
  "group-first/cell:rounded-s-[calc(var(--radius)-1px)] group-first/cell:after:rounded-s-lg group-last/cell:rounded-e-[calc(var(--radius)-1px)] group-last/cell:after:rounded-e-lg",
  "in-data-plain:min-h-6.5 in-data-plain:min-w-6.5 in-data-plain:rounded-md in-data-plain:after:rounded-md",
);

export type AvatarGroupButtonProps = Omit<React.ComponentProps<typeof BaseButton>, "className"> & {
  className?: string;
  /** Names the button for screen readers. Also its tooltip, unless `tooltip` is set. */
  label: string;
  tooltip?: string;
  detail?: string;
};

export function AvatarGroupButton({
  label,
  tooltip = label,
  detail,
  className,
  children,
  ...props
}: AvatarGroupButtonProps) {
  return (
    <Tooltip content={tooltip} detail={detail}>
      <BaseButton className={cn(cell, button, className)} {...props}>
        {children}
        <span className="sr-only">{label}</span>
      </BaseButton>
    </Tooltip>
  );
}
