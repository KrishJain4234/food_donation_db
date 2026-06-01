import { auth } from "@/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Package, Truck, CheckCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import prisma from "@/lib/prisma";

export default async function ReceiverDashboard() {
  const session = await auth();
  const userId = session?.user?.id;

  const receiver = await prisma.receiver.findUnique({
    where: { user_id: userId },
    include: {
      deliveries: {
        orderBy: { created_at: 'desc' },
        include: {
          donation: { include: { donor: true } },
          volunteer: true
        }
      }
    }
  });

  if (!receiver) return <div>Receiver profile not found.</div>;

  const incomingDeliveries = receiver.deliveries.filter(d => ['Pending', 'In_Transit'].includes(d.delivery_status));
  const completedDeliveries = receiver.deliveries.filter(d => d.delivery_status === 'Delivered');

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black">Receiver Dashboard</h1>
          <p className="text-muted-foreground text-lg font-medium mt-1">Welcome back, {receiver.organization_name}!</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="neo-brutalist bg-accent text-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl font-bold">Incoming Deliveries</CardTitle>
            <Truck className="w-6 h-6 text-white" />
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black">{incomingDeliveries.length}</div>
          </CardContent>
        </Card>
        <Card className="neo-brutalist bg-success text-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl font-bold">Total Received</CardTitle>
            <Package className="w-6 h-6 text-white" />
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black">{completedDeliveries.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="neo-brutalist bg-white border-[4px] border-black">
        <CardHeader>
          <CardTitle className="text-2xl font-black">Delivery History</CardTitle>
        </CardHeader>
        <CardContent>
          {receiver.deliveries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground font-semibold">
              No incoming deliveries yet.
            </div>
          ) : (
            <div className="overflow-x-auto border-[3px] border-black rounded">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow className="border-b-[3px] border-black">
                    <TableHead className="font-bold text-black">Food Item</TableHead>
                    <TableHead className="font-bold text-black">Donor</TableHead>
                    <TableHead className="font-bold text-black">Volunteer</TableHead>
                    <TableHead className="font-bold text-black">Date</TableHead>
                    <TableHead className="font-bold text-black">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {receiver.deliveries.map((delivery) => (
                    <TableRow key={delivery.delivery_id} className="border-b-2 border-black/20 font-medium hover:bg-muted/50">
                      <TableCell>{delivery.donation.quantity} {delivery.donation.food_name}</TableCell>
                      <TableCell>{delivery.donation.donor.name}</TableCell>
                      <TableCell>{delivery.volunteer?.name || 'Unassigned'}</TableCell>
                      <TableCell>{format(new Date(delivery.created_at), "MMM d, yyyy")}</TableCell>
                      <TableCell>
                        <Badge className={`neo-brutalist-flat font-bold tracking-wider ${
                          delivery.delivery_status === 'Delivered' ? 'bg-success text-white' : 
                          delivery.delivery_status === 'In_Transit' ? 'bg-secondary text-white' : 'bg-primary text-black'
                        }`}>
                          {delivery.delivery_status.replace("_", " ")}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
