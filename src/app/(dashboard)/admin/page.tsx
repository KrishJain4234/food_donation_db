import { auth } from "@/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users, Truck, Package, Heart, LayoutDashboard, Mail, Phone, MapPin } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import prisma from "@/lib/prisma";

export default async function AdminDashboard() {
  const session = await auth();

  // Use Promise.all for parallel queries - much faster
  const [donorsCount, receiversCount, volunteersCount, donationsCount, recentDonations, allVolunteers, allReceivers, allDonors] = await Promise.all([
    prisma.donor.count(),
    prisma.receiver.count(),
    prisma.volunteer.count(),
    prisma.donation.count(),
    prisma.donation.findMany({
      take: 5,
      orderBy: { created_at: 'desc' },
      include: { donor: true }
    }),
    // Only get first 5 of each for initial load (pagination)
    prisma.volunteer.findMany({
      take: 5,
      include: { deliveries: { select: { delivery_id: true } } },
      orderBy: { created_at: 'desc' }
    }),
    prisma.receiver.findMany({
      take: 5,
      include: { deliveries: { select: { delivery_id: true } } },
      orderBy: { created_at: 'desc' }
    }),
    prisma.donor.findMany({
      take: 5,
      include: { donations: { select: { donation_id: true, status: true } } },
      orderBy: { created_at: 'desc' }
    }),
  ]);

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
          <h1 className="text-4xl font-black">Admin Dashboard</h1>
          <p className="text-muted-foreground text-lg font-medium mt-1">Platform-wide statistics and user management</p>
        </div>
        <Link href="/admin/analytics">
          <Button className="neo-brutalist bg-accent text-white font-bold h-12 px-6">
            <LayoutDashboard className="w-5 h-5 mr-2" />
            Full Analytics
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="neo-brutalist bg-[#fdfbf7]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl font-bold">Total Donors</CardTitle>
            <Heart className="w-6 h-6 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black">{donorsCount}</div>
          </CardContent>
        </Card>
        <Card className="neo-brutalist bg-primary">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl font-bold text-black">Total Receivers</CardTitle>
            <Users className="w-6 h-6 text-black" />
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black text-black">{receiversCount}</div>
          </CardContent>
        </Card>
        <Card className="neo-brutalist bg-secondary">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl font-bold text-white">Total Volunteers</CardTitle>
            <Truck className="w-6 h-6 text-white" />
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black text-white">{volunteersCount}</div>
          </CardContent>
        </Card>
        <Card className="neo-brutalist bg-success">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl font-bold text-white">Total Donations</CardTitle>
            <Package className="w-6 h-6 text-white" />
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black text-white">{donationsCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Table */}
      <Card className="neo-brutalist bg-white">
        <CardHeader>
          <CardTitle className="text-2xl font-black">Recent Donations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto border-[3px] border-black rounded">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow className="border-b-[3px] border-black hover:bg-muted">
                  <TableHead className="font-bold text-black">Donor</TableHead>
                  <TableHead className="font-bold text-black">Food Item</TableHead>
                  <TableHead className="font-bold text-black">Quantity</TableHead>
                  <TableHead className="font-bold text-black">Date</TableHead>
                  <TableHead className="font-bold text-black">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentDonations.map((d) => (
                  <TableRow key={d.donation_id} className="border-b-2 border-black/20 hover:bg-muted/50 font-medium">
                    <TableCell>{d.donor.name}</TableCell>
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
        </CardContent>
      </Card>

      {/* Top Volunteers Section (Limited) */}
      <Card className="neo-brutalist bg-white">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-black">Top Volunteers (Last 5 of {volunteersCount})</CardTitle>
            <Link href="/admin/all-volunteers">
              <Button variant="outline" className="text-sm">View All →</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {allVolunteers.length > 0 ? (
              allVolunteers.map((vol) => (
                <div key={vol.volunteer_id} className="border-2 border-black p-3 rounded neo-brutalist-flat">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div><p className="font-bold">{vol.name}</p><p className="text-sm text-muted-foreground">Name</p></div>
                    <div className="flex items-center gap-2"><Mail className="w-4 h-4" /><div><p className="font-bold truncate text-sm">{vol.email}</p></div></div>
                    <div className="flex items-center gap-2"><Phone className="w-4 h-4" /><div><p className="font-bold">{vol.phone}</p></div></div>
                    <div><Badge className={vol.status === "Available" ? "bg-success" : "bg-muted"}>{vol.status}</Badge></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground">No volunteers found</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Top Receivers Section (Limited) */}
      <Card className="neo-brutalist bg-white">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-black">Top Receivers (Last 5 of {receiversCount})</CardTitle>
            <Link href="/admin/all-receivers">
              <Button variant="outline" className="text-sm">View All →</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {allReceivers.length > 0 ? (
              allReceivers.map((receiver) => (
                <div key={receiver.receiver_id} className="border-2 border-black p-3 rounded neo-brutalist-flat">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div><p className="font-bold text-lg">{receiver.organization_name}</p></div>
                    <div><p className="font-bold text-sm">{receiver.contact_person}</p></div>
                    <div className="flex items-center gap-2"><Mail className="w-4 h-4" /><p className="font-bold truncate text-sm">{receiver.email}</p></div>
                    <div className="flex items-center gap-2"><MapPin className="w-4 h-4" /><p className="font-bold truncate text-sm">{receiver.location}</p></div>
                    <div className="text-right"><p className="font-bold">{receiver.deliveries?.length || 0}</p><p className="text-sm text-muted-foreground">Deliveries</p></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground">No receivers found</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Top Donors Section (Limited) */}
      <Card className="neo-brutalist bg-white">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-black">Top Donors (Last 5 of {donorsCount})</CardTitle>
            <Link href="/admin/all-donors">
              <Button variant="outline" className="text-sm">View All →</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {allDonors.length > 0 ? (
              allDonors.map((donor) => (
                <div key={donor.donor_id} className="border-2 border-black p-3 rounded neo-brutalist-flat">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div><p className="font-bold">{donor.name}</p></div>
                    <div className="flex items-center gap-2"><Mail className="w-4 h-4" /><p className="font-bold truncate text-sm">{donor.email}</p></div>
                    <div className="flex items-center gap-2"><MapPin className="w-4 h-4" /><p className="font-bold truncate text-sm">{donor.address}</p></div>
                    <div className="flex items-center gap-2"><Phone className="w-4 h-4" /><p className="font-bold">{donor.phone}</p></div>
                    <div className="text-right"><p className="font-bold text-lg">{donor.donations?.length || 0}</p><p className="text-sm text-muted-foreground">Donations</p></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground">No donors found</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
