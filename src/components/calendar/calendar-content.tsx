"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGlobalDealerGuard } from "@/lib/auth/use-global-dealer-guard";

const appointments = [
  {
    id: 1,
    customer: "David Martinez",
    vehicle: "2023 Tesla Model 3",
    time: "14:00",
    duration: 60,
    type: "Test Drive",
    color: "bg-blue-500",
  },
  {
    id: 2,
    customer: "Lisa Anderson",
    vehicle: "2024 BMW X5",
    time: "16:30",
    duration: 45,
    type: "Consultation",
    color: "bg-purple-500",
  },
  {
    id: 3,
    customer: "James Wilson",
    vehicle: "2023 Mercedes C-Class",
    time: "10:00",
    duration: 90,
    type: "Financing",
    color: "bg-green-500",
  },
];

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const timeSlots = Array.from({ length: 12 }, (_, i) => `${i + 8}:00`);

export function CalendarContent() {
  useGlobalDealerGuard();
  const [view, setView] = useState<"week" | "day">("week");
  const [selectedDate, setSelectedDate] = useState(new Date());

  return (
    <main className="flex-1 overflow-y-auto bg-background">
      <div className="mx-auto max-w-7xl space-y-6 p-8">
        {/* Calendar Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="min-w-48 text-center">
                <h2 className="text-xl font-semibold">
                  {selectedDate.toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Week of Jan 22 - 28, 2024
                </p>
              </div>
              <Button variant="outline" size="icon">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <Button variant="outline" size="sm">
              Today
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-border">
              <Button
                variant={view === "week" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setView("week")}
              >
                Week
              </Button>
              <Button
                variant={view === "day" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setView("day")}
              >
                Day
              </Button>
            </div>
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              New Appointment
            </Button>
          </div>
        </div>

        {/* Week View */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <div className="min-w-max">
                {/* Header */}
                <div className="grid grid-cols-8 border-b border-border">
                  <div className="border-r border-border p-4">
                    <p className="text-sm font-medium text-muted-foreground">
                      Time
                    </p>
                  </div>
                  {weekDays.map((day, index) => (
                    <div
                      key={day}
                      className="border-r border-border p-4 text-center"
                    >
                      <p className="text-sm font-medium">{day}</p>
                      <p className="text-2xl font-semibold">
                        {22 + index}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Time Grid */}
                <div className="grid grid-cols-8">
                  {timeSlots.map((time, timeIndex) => (
                    <>
                      <div
                        key={`time-${timeIndex}`}
                        className="border-b border-r border-border p-4"
                      >
                        <p className="text-sm text-muted-foreground">
                          {time}
                        </p>
                      </div>
                      {weekDays.map((day, dayIndex) => {
                        // Show appointment on Tuesday at 2 PM
                        const hasAppointment =
                          dayIndex === 1 && timeIndex === 6;

                        return (
                          <div
                            key={`${day}-${timeIndex}`}
                            className="relative min-h-20 border-b border-r border-border p-2 transition-colors hover:bg-muted/50"
                          >
                            {hasAppointment && (
                              <div className="rounded-lg bg-blue-500 p-2 text-xs text-white shadow-md">
                                <p className="font-semibold">
                                  David Martinez
                                </p>
                                <p className="text-blue-100">
                                  Test Drive - Tesla Model 3
                                </p>
                                <p className="mt-1 text-blue-100">
                                  2:00 PM - 3:00 PM
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Legend */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-blue-500" />
            <span className="text-sm text-muted-foreground">Test Drive</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-purple-500" />
            <span className="text-sm text-muted-foreground">Consultation</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-green-500" />
            <span className="text-sm text-muted-foreground">Financing</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-amber-500" />
            <span className="text-sm text-muted-foreground">Service</span>
          </div>
        </div>
      </div>
    </main>
  );
}
