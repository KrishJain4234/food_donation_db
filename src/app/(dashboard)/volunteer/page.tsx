import { auth } from "@/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Truck, CheckCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import prisma from "@/lib/prisma";

export default async function VolunteerDashboard() {
  const session = await auth();
  const userId = session?.user?.id;

  const volunteer = await prisma.volunteer.findUnique({
    where: { user_id: userId },
  });

  if (!volunteer) return <div>Volunteer profile not found.</div>;

  const activeDeliveries = await prisma.delivery.findMany({
    where: { 
      volunteer_id: volunteer.volunteer_id,
      delivery_status: { in: ['Pending', 'In_Transit'] }
    },
    include: {
      donation: { include: { donor: true } },
      receiver: true
    }
  });

  const availableDonations = await prisma.donation.findMany({
    where: { status: 'Pending' },
    include: { donor: true }
  });

  const completedDeliveries = await prisma.delivery.count({
    where: { volunteer_id: volunteer.volunteer_id, delivery_status: 'Delivered' }
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black">Volunteer Dashboard</h1>
          <p className="text-muted-foreground text-lg font-medium mt-1">Manage your pickups and deliveries</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="neo-brutalist bg-secondary text-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl font-bold">Active Deliveries</CardTitle>
            <Truck className="w-6 h-6 text-white" />
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black">{activeDeliveries.length}</div>
          </CardContent>
        </Card>
        <Card className="neo-brutalist bg-success text-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl font-bold">Completed Deliveries</CardTitle>
            <CheckCircle className="w-6 h-6 text-white" />
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black">{completedDeliveries}</div>
          </CardContent>
        </Card>
      </div>

      {activeDeliveries.length > 0 && (
        <Card className="neo-brutalist bg-white border-primary border-[4px]">
          <CardHeader>
            <CardTitle className="text-2xl font-black flex items-center gap-2">
              <Truck className="text-primary" /> Your Active Deliveries
            </CardTitle>
          </CardHeader>
          <CardContent>
             <div className="overflow-x-auto border-[3px] border-black rounded">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow className="border-b-[3px] border-black">
                    <TableHead className="font-bold text-black">Pickup From</TableHead>
                    <TableHead className="font-bold text-black">Deliver To</TableHead>
                    <TableHead className="font-bold text-black">Items</TableHead>
                    <TableHead className="font-bold text-black">Status</TableHead>
                    <TableHead className="font-bold text-black">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeDeliveries.map((delivery) => (
                    <TableRow key={delivery.delivery_id} className="border-b-2 border-black/20 font-medium">
                      <TableCell>
                        <p className="font-bold">{delivery.donation.donor.name}</p>
                        <p className="text-sm text-muted-foreground">{delivery.donation.pickup_address}</p>
                      </TableCell>
                      <TableCell>
                        <p className="font-bold">{delivery.receiver?.organization_name}</p>
                        <p className="text-sm text-muted-foreground">{delivery.receiver?.location}</p>
                      </TableCell>
                      <TableCell>{delivery.donation.quantity} {delivery.donation.food_name}</TableCell>
                      <TableCell>
                        <Badge className="neo-brutalist-flat bg-accent text-white font-bold">{delivery.delivery_status}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button className="neo-brutalist bg-success text-white font-bold h-10">
                          Update Status
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="neo-brutalist bg-white">
        <CardHeader>
          <CardTitle className="text-2xl font-black flex items-center gap-2">
            <Clock className="text-secondary" /> Available for Pickup
          </CardTitle>
        </CardHeader>
        <CardContent>
          {availableDonations.length === 0 ? (
            <p className="text-muted-foreground font-semibold py-4">No pending donations available at the moment.</p>
          ) : (
            <div className="overflow-x-auto border-[3px] border-black rounded">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow className="border-b-[3px] border-black">
                    <TableHead className="font-bold text-black">Donor</TableHead>
                    <TableHead className="font-bold text-black">Location</TableHead>
                    <TableHead className="font-bold text-black">Food Items</TableHead>
                    <TableHead className="font-bold text-black">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {availableDonations.map((donation) => (
                    <TableRow key={donation.donation_id} className="border-b-2 border-black/20 font-medium">
                      <TableCell>{donation.donor.name}</TableCell>
                      <TableCell>{donation.pickup_address}</TableCell>
                      <TableCell>{donation.quantity} of {donation.food_name}</TableCell>
                      <TableCell>
                        <Button className="neo-brutalist bg-primary text-black font-bold h-10">
                          Accept Pickup
                        </Button>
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
