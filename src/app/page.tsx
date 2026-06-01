import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Heart, Truck, Users, Activity, CheckCircle2 } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();
  if (session?.user?.role) {
    const roleToPath: Record<string, string> = {
      ADMIN: "/admin",
      DONOR: "/donor",
      VOLUNTEER: "/volunteer",
      RECEIVER: "/receiver"
    };
    redirect(roleToPath[session.user.role] || "/");
  }
  return (
    <div className="min-h-screen bg-background">
      {/* NAVBAR */}
      <nav className="border-b-[3px] border-black bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary border-2 border-black rounded flex items-center justify-center neo-brutalist-flat">
              <Heart className="w-6 h-6 text-black fill-black" />
            </div>
            <span className="text-2xl font-black tracking-tight">FoodShare</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="outline" className="neo-brutalist bg-white text-black font-bold h-12 px-6 text-lg">
                Login
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="neo-brutalist bg-primary text-black font-bold h-12 px-6 text-lg hover:bg-primary/90">
                Sign Up
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 relative z-10">
            <h1 className="text-5xl md:text-7xl font-black leading-[1.1] tracking-tight">
              Share Food.<br/>
              <span className="text-primary" style={{ textShadow: "4px 4px 0px #111" }}>Spread Hope.</span><br/>
              End Hunger.
            </h1>
            <p className="text-xl font-medium max-w-lg border-l-[4px] border-secondary pl-4">
              Join the movement to redirect surplus food to those in need. Whether you're a donor, volunteer, or NGO, you have the power to make an impact.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link href="/signup">
                <Button className="neo-brutalist bg-secondary text-white font-bold h-16 px-8 text-xl hover:bg-secondary/90">
                  Donate Now <ArrowRight className="ml-2 w-6 h-6" />
                </Button>
              </Link>
              <Link href="/about">
                <Button variant="outline" className="neo-brutalist bg-[#fdfbf7] font-bold h-16 px-8 text-xl">
                  Learn More
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-accent translate-x-4 translate-y-4 rounded-xl border-[3px] border-black" />
            <div className="relative z-10 w-full h-[500px] bg-gradient-to-br from-primary to-secondary rounded-xl border-[3px] border-black neo-brutalist-flat flex flex-col items-center justify-center text-white gap-4">
              <Heart className="w-24 h-24 fill-white" />
              <p className="text-3xl font-black text-center">Food Donation<br/>System Ready</p>
            </div>
            {/* Floating Badge */}
            <div className="absolute -bottom-6 -left-6 z-20 bg-success border-[3px] border-black p-4 rounded-lg neo-brutalist text-white flex items-center gap-3">
              <div className="bg-white p-2 border-2 border-black rounded-full">
                <Activity className="text-success w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-2xl">250+</p>
                <p className="text-sm font-semibold uppercase tracking-wider">Active Donors</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="bg-secondary text-white border-y-[3px] border-black py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: "Meals Shared", value: "10,000+", icon: Heart },
              { label: "Volunteers", value: "500+", icon: Users },
              { label: "NGO Partners", value: "150+", icon: CheckCircle2 },
              { label: "Cities Active", value: "25+", icon: Truck },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center space-y-2">
                <div className="w-16 h-16 bg-white border-[3px] border-black rounded-full flex items-center justify-center neo-brutalist mb-2 text-secondary">
                  <stat.icon className="w-8 h-8" />
                </div>
                <h3 className="text-4xl font-black">{stat.value}</h3>
                <p className="font-bold text-lg">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-black mb-6">How FoodShare Works</h2>
          <p className="text-xl font-medium">A seamless platform connecting surplus food with those who need it most, tracked every step of the way.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              title: "1. Donate",
              desc: "Donors list excess food on the platform with details and pickup location.",
              color: "bg-primary",
              textColor: "text-black"
            },
            {
              title: "2. Volunteer",
              desc: "Verified volunteers accept the pickup and transport it safely.",
              color: "bg-accent",
              textColor: "text-white"
            },
            {
              title: "3. Deliver",
              desc: "NGOs receive the food and distribute it to their communities.",
              color: "bg-success",
              textColor: "text-white"
            }
          ].map((step, i) => (
            <Card key={i} className={`neo-brutalist ${step.color} ${step.textColor} border-[3px]`}>
              <CardHeader>
                <CardTitle className="text-3xl font-black">{step.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold opacity-90">{step.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t-[3px] border-black bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Heart className="w-8 h-8 text-primary fill-primary" />
            <span className="text-3xl font-black">FoodShare</span>
          </div>
          <p className="font-bold text-lg">&copy; 2026 FoodShare Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
