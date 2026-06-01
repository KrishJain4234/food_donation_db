import { auth } from "@/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Package, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import prisma from "@/lib/prisma";

export default async function DonorDashboard() {
  const session = await auth();
  const userId = session?.user?.id;

  const donor = await prisma.donor.findUnique({
    where: { user_id: userId },
    include: {
      donations: {
        orderBy: { created_at: 'desc' },
        take: 5
      }
    }
  });

  if (!donor) return <div>Donor profile not found.</div>;

  const totalDonations = await prisma.donation.count({ where: { donor_id: donor.donor_id } });
  const pendingDonations = await prisma.donation.count({ where: { donor_id: donor.donor_id, status: 'Pending' } });
  const deliveredDonations = await prisma.donation.count({ where: { donor_id: donor.donor_id, status: 'Delivered' } });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-primary text-black';
      case 'Assigned': return 'bg-secondary text-white';
      case 'Picked_Up': return 'bg-accent text-white';
      case 'Delivered': return 'bg-success text-white';
      case 'Cancelled': return 'bg-destructive text-white';
      default: return 'bg-muted text-foreground';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black">Donor Dashboard</h1>
          <p className="text-muted-foreground text-lg font-medium mt-1">Welcome back, {donor.name}!</p>
        </div>
        <Link href="/donor/create">
          <Button className="neo-brutalist bg-secondary text-white font-bold h-12 px-6">
            <Plus className="w-5 h-5 mr-2" />
            Donate Food
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="neo-brutalist bg-[#fdfbf7]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl font-bold">Total Donations</CardTitle>
            <Package className="w-6 h-6 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black">{totalDonations}</div>
          </CardContent>
        </Card>
        <Card className="neo-brutalist bg-primary">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl font-bold text-black">Pending Pickups</CardTitle>
            <Clock className="w-6 h-6 text-black" />
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black text-black">{pendingDonations}</div>
          </CardContent>
        </Card>
        <Card className="neo-brutalist bg-success">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl font-bold text-white">Delivered</CardTitle>
            <CheckCircle className="w-6 h-6 text-white" />
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black text-white">{deliveredDonations}</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Table */}
      <Card className="neo-brutalist bg-white">
        <CardHeader>
          <CardTitle className="text-2xl font-black">Recent Donations</CardTitle>
        </CardHeader>
        <CardContent>
          {donor.donations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground font-semibold">
              No donations yet. Click "Donate Food" to get started!
            </div>
          ) : (
            <div className="overflow-x-auto border-[3px] border-black rounded">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow className="border-b-[3px] border-black hover:bg-muted">
                    <TableHead className="font-bold text-black">Food Item</TableHead>
                    <TableHead className="font-bold text-black">Quantity</TableHead>
                    <TableHead className="font-bold text-black">Date</TableHead>
                    <TableHead className="font-bold text-black">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {donor.donations.map((d) => (
                    <TableRow key={d.donation_id} className="border-b-2 border-black/20 hover:bg-muted/50 font-medium">
                      <TableCell>{d.food_name}</TableCell>
                      <TableCell>{d.quantity}</TableCell>
                      <TableCell>{format(new Date(d.created_at), "MMM d, yyyy")}</TableCell>
                      <TableCell>
                        <Badge className={`neo-brutalist-flat ${getStatusColor(d.status)} uppercase font-bold tracking-wider`}>
                          {d.status.replace("_", " ")}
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
