"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LogoutPage() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    await signOut({ callbackUrl: "/login" });
  }

  return (
    <Card className="mx-auto mt-20 w-[400px] border border-gray-300 bg-white shadow-md">
      <CardHeader>
        <CardTitle>Logout</CardTitle>
        <CardDescription>Are you sure you want to logout?</CardDescription>
      </CardHeader>
      <CardFooter>
        <CardAction>
          <Button
            type="button"
            disabled={isLoggingOut}
            onClick={() => router.back()}
          >
            Cancel
          </Button>
        </CardAction>
        <CardAction>
          <Button
            type="button"
            variant="destructive"
            className="ml-2"
            disabled={isLoggingOut}
            onClick={handleLogout}
          >
            {isLoggingOut ? "Logging out..." : "Yes, logout"}
          </Button>
        </CardAction>
      </CardFooter>
    </Card>
  );
}
