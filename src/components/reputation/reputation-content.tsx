"use client";

import { Star, ThumbsUp, MessageSquare, TrendingUp, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGlobalDealerGuard } from "@/lib/auth/use-global-dealer-guard";

const reviews = [
  {
    id: 1,
    customer: "John Smith",
    rating: 5,
    sentiment: "positive",
    date: "2 days ago",
    platform: "Google",
    text: "Excellent service! Sarah was very helpful and made the car buying process smooth and easy. Highly recommend!",
    responded: false,
  },
  {
    id: 2,
    customer: "Emily Davis",
    rating: 5,
    sentiment: "positive",
    date: "3 days ago",
    platform: "Yelp",
    text: "Best dealership experience I've ever had. The team was professional and transparent about pricing. Love my new car!",
    responded: true,
  },
  {
    id: 3,
    customer: "Michael Brown",
    rating: 4,
    sentiment: "positive",
    date: "5 days ago",
    platform: "Facebook",
    text: "Good selection of vehicles. The financing process took a bit longer than expected, but overall satisfied.",
    responded: false,
  },
  {
    id: 4,
    customer: "Lisa Anderson",
    rating: 3,
    sentiment: "neutral",
    date: "1 week ago",
    platform: "Google",
    text: "Average experience. The car was as described, but felt a bit rushed during the paperwork.",
    responded: false,
  },
];

export function ReputationContent() {
  useGlobalDealerGuard();
  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "bg-green-500/10 text-green-600 border-green-500/20";
      case "neutral":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      case "negative":
        return "bg-red-500/10 text-red-600 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-600 border-gray-500/20";
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[...Array(5)].map((_, index) => (
          <Star
            key={index}
            className={`h-4 w-4 ${
              index < rating
                ? "fill-amber-400 text-amber-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <main className="flex-1 overflow-y-auto bg-background">
      <div className="mx-auto max-w-7xl space-y-6 p-8">
        {/* Metrics */}
        <div className="grid gap-6 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Average Rating
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-semibold">4.6</span>
                <div className="flex">
                  {renderStars(5)}
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                From 247 reviews
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Positive Reviews
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">89%</div>
              <div className="mt-2 flex items-center text-sm text-green-600">
                <TrendingUp className="mr-1 h-4 w-4" />
                +5.2% this month
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Response Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">92%</div>
              <p className="mt-2 text-sm text-muted-foreground">
                Avg. response: 2.4 hours
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                New Reviews
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">12</div>
              <p className="mt-2 text-sm text-muted-foreground">
                This week
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <Select defaultValue="all">
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Platform" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              <SelectItem value="google">Google</SelectItem>
              <SelectItem value="yelp">Yelp</SelectItem>
              <SelectItem value="facebook">Facebook</SelectItem>
            </SelectContent>
          </Select>

          <Select defaultValue="all">
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Rating" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Ratings</SelectItem>
              <SelectItem value="5">5 Stars</SelectItem>
              <SelectItem value="4">4 Stars</SelectItem>
              <SelectItem value="3">3 Stars</SelectItem>
              <SelectItem value="2">2 Stars</SelectItem>
              <SelectItem value="1">1 Star</SelectItem>
            </SelectContent>
          </Select>

          <Select defaultValue="all">
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Reviews</SelectItem>
              <SelectItem value="responded">Responded</SelectItem>
              <SelectItem value="pending">Pending Response</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Reviews Feed */}
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold">{review.customer}</h3>
                      <Badge variant="secondary">{review.platform}</Badge>
                      {review.responded && (
                        <Badge
                          variant="outline"
                          className="bg-green-500/10 text-green-600 border-green-500/20"
                        >
                          <MessageSquare className="mr-1 h-3 w-3" />
                          Responded
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {renderStars(review.rating)}
                      <span className="text-sm text-muted-foreground">
                        {review.date}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={getSentimentColor(review.sentiment)}
                  >
                    {review.sentiment}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed">{review.text}</p>

                {!review.responded && (
                  <div className="space-y-3 rounded-lg bg-muted/50 p-4">
                    <label className="text-sm font-medium">
                      Compose Response
                    </label>
                    <Textarea
                      placeholder="Thank you for your review..."
                      className="min-h-24 bg-background"
                    />
                    <div className="flex gap-2">
                      <Button size="sm">
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Publish Response
                      </Button>
                      <Button variant="outline" size="sm">
                        Save Draft
                      </Button>
                    </div>
                  </div>
                )}

                {review.responded && (
                  <div className="rounded-lg border border-border bg-muted/30 p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">Your Response</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Thank you for your wonderful feedback! We're thrilled to
                      hear about your positive experience. Looking forward to
                      serving you again!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}
