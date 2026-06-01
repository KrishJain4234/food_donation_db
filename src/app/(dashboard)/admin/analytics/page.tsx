"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Mock data since we can't easily fetch server-side in this client component without a complex setup for MVP
const monthlyData = [
  { name: 'Jan', donations: 40, deliveries: 24 },
  { name: 'Feb', donations: 30, deliveries: 13 },
  { name: 'Mar', donations: 20, deliveries: 98 },
  { name: 'Apr', donations: 27, deliveries: 39 },
  { name: 'May', donations: 18, deliveries: 48 },
  { name: 'Jun', donations: 23, deliveries: 38 },
];

const foodCategoryData = [
  { name: 'Cooked Food', value: 400 },
  { name: 'Raw Groceries', value: 300 },
  { name: 'Packaged Food', value: 300 },
  { name: 'Fruits & Veggies', value: 200 },
];

const COLORS = ['#FFD93D', '#4D96FF', '#FF6B6B', '#6BCB77'];

export default function AnalyticsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-black">Analytics</h1>
        <p className="text-muted-foreground text-lg font-medium mt-1">Platform performance and distribution metrics</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="neo-brutalist bg-white border-[4px] border-black">
          <CardHeader>
            <CardTitle className="text-2xl font-black">Monthly Donations vs Deliveries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ border: '3px solid black', borderRadius: '4px', boxShadow: '4px 4px 0px 0px black' }}
                  />
                  <Legend />
                  <Bar dataKey="donations" fill="#FFD93D" stroke="black" strokeWidth={2} name="Donations" />
                  <Bar dataKey="deliveries" fill="#6BCB77" stroke="black" strokeWidth={2} name="Deliveries" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="neo-brutalist bg-white border-[4px] border-black">
          <CardHeader>
            <CardTitle className="text-2xl font-black">Food Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={foodCategoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={150}
                    fill="#8884d8"
                    dataKey="value"
                    stroke="black"
                    strokeWidth={2}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {foodCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ border: '3px solid black', borderRadius: '4px', boxShadow: '4px 4px 0px 0px black' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
