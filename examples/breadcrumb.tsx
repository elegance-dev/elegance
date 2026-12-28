import { Breadcrumb, BreadcrumbItem } from "@/components/elegance/breadcrumb";

export default function BreadcrumbDemo() {
  return (
    <Breadcrumb url="https://example.com/collection/bowl">
      <BreadcrumbItem href="#museum">Collection</BreadcrumbItem>
      <BreadcrumbItem href="#ceramics">Ceramics</BreadcrumbItem>
      <BreadcrumbItem href="#coast">Workshops of the north coast</BreadcrumbItem>
      <BreadcrumbItem>Blue glazed bowl</BreadcrumbItem>
    </Breadcrumb>
  );
}

export function LongPath() {
  return (
    <Breadcrumb>
      <BreadcrumbItem href="#files">Files</BreadcrumbItem>
      <BreadcrumbItem href="#city">City office</BreadcrumbItem>
      <BreadcrumbItem href="#permits">Building permits</BreadcrumbItem>
      <BreadcrumbItem href="#year">2027</BreadcrumbItem>
      <BreadcrumbItem href="#street">Harbor Street</BreadcrumbItem>
      <BreadcrumbItem>Number 14, new roof</BreadcrumbItem>
    </Breadcrumb>
  );
}
