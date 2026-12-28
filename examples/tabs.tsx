import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/elegance/tabs";

const orders = [
  { value: "all", label: "All", count: 148 },
  { value: "pack", label: "To pack", count: 12 },
  { value: "shipped", label: "Shipped", count: 38 },
];

export default function TabsDemo() {
  return (
    <Tabs defaultValue="all" className="w-full max-w-96">
      <TabsList>
        {orders.map((order) => (
          <TabsTrigger key={order.value} value={order.value}>
            {order.label} <TabsCount>{order.count}</TabsCount>
          </TabsTrigger>
        ))}
      </TabsList>
      {orders.map((order) => (
        <TabsContent key={order.value} value={order.value} className="text-muted-foreground">
          {order.count} orders in “{order.label}”.
        </TabsContent>
      ))}
    </Tabs>
  );
}

export function Vertical() {
  return (
    <Tabs defaultValue="profile" orientation="vertical" className="w-full max-w-120">
      <TabsList>
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">Your name and picture.</TabsContent>
      <TabsContent value="security">Password and sign-in steps.</TabsContent>
      <TabsContent value="billing">Plan and invoices.</TabsContent>
    </Tabs>
  );
}
