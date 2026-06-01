"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

const donationSchema = z.object({
  food_name: z.string().min(2, "Food name must be at least 2 characters"),
  quantity: z.string().min(1, "Quantity is required"),
  food_type: z.string().min(1, "Food type is required"),
  expiry_time: z.string().min(1, "Expiry time is required"),
});

type DonationFormValues = z.infer<typeof donationSchema>;

export default function CreateDonationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<DonationFormValues>({
    resolver: zodResolver(donationSchema),
  });

  const onSubmit = async (data: DonationFormValues) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        router.push("/donor");
        router.refresh();
      } else {
        setError("Failed to create donation.");
      }
    } catch (err) {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href="/donor" className="inline-flex items-center text-sm font-bold hover:underline mb-4">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Dashboard
      </Link>
      
      <Card className="neo-brutalist bg-white">
        <CardHeader>
          <CardTitle className="text-3xl font-black">Donate Food</CardTitle>
          <CardDescription className="text-lg font-medium text-muted-foreground">
            Provide details about the surplus food you want to donate.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            {error && (
              <div className="bg-destructive/15 text-destructive border-2 border-destructive p-3 font-semibold">
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="food_name" className="text-base font-semibold">Food Description</Label>
              <Input
                id="food_name"
                placeholder="e.g., Rice, Dal, Mixed Veg, 50 packed boxes"
                {...register("food_name")}
                className="neo-brutalist-flat p-5 text-base"
              />
              {errors.food_name && <p className="text-destructive font-medium text-sm">{errors.food_name.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="quantity" className="text-base font-semibold">Quantity</Label>
                <Input
                  id="quantity"
                  placeholder="e.g., 20 kg or 50 meals"
                  {...register("quantity")}
                  className="neo-brutalist-flat p-5 text-base"
                />
                {errors.quantity && <p className="text-destructive font-medium text-sm">{errors.quantity.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="text-base font-semibold">Food Type</Label>
                <Select onValueChange={(val) => setValue("food_type", val)}>
                  <SelectTrigger className="neo-brutalist-flat h-12 text-base">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="neo-brutalist-flat bg-white">
                    <SelectItem value="Cooked Food">Cooked Food</SelectItem>
                    <SelectItem value="Raw Groceries">Raw Groceries</SelectItem>
                    <SelectItem value="Packaged Food">Packaged Food</SelectItem>
                    <SelectItem value="Fruits & Veggies">Fruits & Veggies</SelectItem>
                  </SelectContent>
                </Select>
                {errors.food_type && <p className="text-destructive font-medium text-sm">{errors.food_type.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="expiry_time" className="text-base font-semibold">Estimated Expiry Time</Label>
              <Input
                id="expiry_time"
                type="datetime-local"
                {...register("expiry_time")}
                className="neo-brutalist-flat p-5 text-base"
              />
              <p className="text-sm text-muted-foreground font-medium mt-1">When will this food go bad?</p>
              {errors.expiry_time && <p className="text-destructive font-medium text-sm">{errors.expiry_time.message}</p>}
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              type="submit" 
              className="w-full neo-brutalist bg-secondary text-white font-bold h-14 text-lg hover:bg-secondary/90"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Donation"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
