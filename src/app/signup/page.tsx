"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Role } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum([Role.ADMIN, Role.DONOR, Role.VOLUNTEER, Role.RECEIVER]),
  phone: z.string().min(10, "Phone number is required"),
  address: z.string().optional(),
  organization_name: z.string().optional(),
  location: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.role === Role.DONOR && !data.address) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Address is required for donors",
      path: ["address"],
    });
  }
  if (data.role === Role.RECEIVER) {
    if (!data.organization_name) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Organization name is required for receivers",
        path: ["organization_name"],
      });
    }
    if (!data.location) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Location is required for receivers",
        path: ["location"],
      });
    }
  }
});

type SignupFormValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: Role.DONOR,
    },
  });

  const selectedRole = watch("role");

  const onSubmit = async (data: SignupFormValues) => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        router.push("/login");
      } else {
        const result = await res.json();
        setError(result.message || "Registration failed");
      }
    } catch (err) {
      setError("An error occurred during registration");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/20 p-4 py-12">
      <Card className="w-full max-w-xl neo-brutalist bg-white">
        <CardHeader className="space-y-1">
          <CardTitle className="text-3xl font-bold tracking-tight">Create an account</CardTitle>
          <CardDescription className="text-muted-foreground text-lg">
            Join the Food Donation Tracking System
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            {error && (
              <div className="bg-destructive/15 text-destructive border-2 border-destructive p-3 font-semibold">
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <Label className="text-base font-semibold">Role</Label>
              <Select value={selectedRole} onValueChange={(val) => setValue("role", val as any)}>
                <SelectTrigger className="neo-brutalist-flat h-12 text-base">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent className="neo-brutalist-flat bg-white">
                  <SelectItem value={Role.ADMIN}>Admin (Manage System)</SelectItem>
                  <SelectItem value={Role.DONOR}>Donor</SelectItem>
                  <SelectItem value={Role.VOLUNTEER}>Volunteer</SelectItem>
                  <SelectItem value={Role.RECEIVER}>Receiver (NGO)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-base font-semibold">Name / Contact Person</Label>
                <Input
                  id="name"
                  {...register("name")}
                  className="neo-brutalist-flat text-base p-5"
                />
                {errors.name && <p className="text-destructive text-sm font-medium">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-base font-semibold">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  className="neo-brutalist-flat text-base p-5"
                />
                {errors.email && <p className="text-destructive text-sm font-medium">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-base font-semibold">Password</Label>
                <Input
                  id="password"
                  type="password"
                  {...register("password")}
                  className="neo-brutalist-flat text-base p-5"
                />
                {errors.password && <p className="text-destructive text-sm font-medium">{errors.password.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-base font-semibold">Phone</Label>
                <Input
                  id="phone"
                  {...register("phone")}
                  className="neo-brutalist-flat text-base p-5"
                />
                {errors.phone && <p className="text-destructive text-sm font-medium">{errors.phone.message}</p>}
              </div>
            </div>

            {selectedRole === Role.DONOR && (
              <div className="space-y-2">
                <Label htmlFor="address" className="text-base font-semibold">Pickup Address</Label>
                <Input
                  id="address"
                  {...register("address")}
                  className="neo-brutalist-flat text-base p-5"
                />
                {errors.address && <p className="text-destructive text-sm font-medium">{errors.address.message}</p>}
              </div>
            )}

            {selectedRole === Role.RECEIVER && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="organization_name" className="text-base font-semibold">Organization Name</Label>
                  <Input
                    id="organization_name"
                    {...register("organization_name")}
                    className="neo-brutalist-flat text-base p-5"
                  />
                  {errors.organization_name && <p className="text-destructive text-sm font-medium">{errors.organization_name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location" className="text-base font-semibold">Location</Label>
                  <Input
                    id="location"
                    {...register("location")}
                    className="neo-brutalist-flat text-base p-5"
                  />
                  {errors.location && <p className="text-destructive text-sm font-medium">{errors.location.message}</p>}
                </div>
              </>
            )}
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button 
              type="submit" 
              className="w-full neo-brutalist bg-secondary text-white hover:bg-secondary/90 text-lg h-14 font-bold"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Sign Up"}
            </Button>
            <div className="text-center text-sm font-medium">
              Already have an account?{" "}
              <Link href="/login" className="text-primary hover:underline underline-offset-4">
                Login
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
