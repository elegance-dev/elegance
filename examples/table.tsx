import { Badge } from "@/components/elegance/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/elegance/table";
import { TableSortHead, useTableSort } from "@/components/elegance/table-sort";

const orders = [
  { id: "2041", customer: "Ada Moreno", status: "Shipped", tone: "success", total: "$184.00" },
  { id: "2040", customer: "Jon Bell", status: "To pack", tone: "warning", total: "$62.50" },
  { id: "2039", customer: "Priya Nair", status: "Payment failed", tone: "destructive", total: "$310.00" },
] as const;

export default function TableDemo() {
  return (
    <Table aria-label="Latest orders" framed>
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-semibold">{order.id}</TableCell>
            <TableCell>{order.customer}</TableCell>
            <TableCell>
              <Badge tone={order.tone} variant="plain" dot>
                {order.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right">{order.total}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-right">$556.50</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

const products = [
  { name: "Walnut tray", sold: 48, price: 6400, added: new Date(2026, 8, 14), onSale: false },
  { name: "Bedside lamp", sold: 112, price: 14800, added: new Date(2026, 2, 3), onSale: true },
  { name: "Linen throw", sold: 73, price: 8900, added: new Date(2026, 10, 22), onSale: false },
  { name: "Stoneware mug", sold: 206, price: 2200, added: new Date(2025, 11, 9), onSale: true },
];

const writeDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

export function Sortable() {
  const { rows, head } = useTableSort(products, {
    defaultSort: { key: "sold", direction: "desc" },
    first: { price: "asc" },
  });
  return (
    <Table aria-label="Products" framed>
      <TableHeader>
        <TableRow>
          <TableSortHead {...head("name")}>Product</TableSortHead>
          <TableSortHead {...head("onSale")}>On sale</TableSortHead>
          <TableSortHead {...head("added")}>Added</TableSortHead>
          <TableSortHead {...head("sold")} end>
            Sold
          </TableSortHead>
          <TableSortHead {...head("price")} end>
            Price
          </TableSortHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((product) => (
          <TableRow key={product.name}>
            <TableCell className="font-semibold">{product.name}</TableCell>
            <TableCell>{product.onSale ? "Yes" : "No"}</TableCell>
            <TableCell>{writeDay.format(product.added)}</TableCell>
            <TableCell className="text-end">{product.sold}</TableCell>
            <TableCell className="text-end">${product.price / 100}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
