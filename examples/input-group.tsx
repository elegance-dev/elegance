import { MagnifyingGlass, X } from "@phosphor-icons/react";
import {
  InputGroup,
  InputGroupButton,
  InputGroupIcon,
  InputGroupInput,
  InputGroupText,
} from "@/components/elegance/input-group";

export default function InputGroupDemo() {
  return (
    <div className="grid w-full max-w-96 gap-3">
      <InputGroup>
        <InputGroupIcon>
          <MagnifyingGlass />
        </InputGroupIcon>
        <InputGroupInput aria-label="Search orders" defaultValue="Lamp" />
        <InputGroupButton aria-label="Clear search">
          <X weight="bold" />
        </InputGroupButton>
      </InputGroup>
      <InputGroup>
        <InputGroupText>https://</InputGroupText>
        <InputGroupInput aria-label="Address" defaultValue="northwind" />
        <InputGroupText>.shop</InputGroupText>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Discount code" placeholder="Discount code" />
        <InputGroupButton>Apply</InputGroupButton>
      </InputGroup>
    </div>
  );
}
