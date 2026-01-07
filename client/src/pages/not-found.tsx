import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md mx-4 shadow-xl border-border">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900 font-display">404 Page Not Found</h1>
          </div>

          <p className="mt-4 text-sm text-gray-600">
            The protocol you requested does not exist.
          </p>

          <div className="mt-8">
             <Link href="/">
              <button className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                Return to Home
              </button>
             </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
