import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import connectDB from "@/lib/dbConnect";
import User from "@/models/user";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface DbUserRecord {
  _id: { toString(): string };
  name?: string;
  email: string;
  image?: string;
  isAdmin?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = name?.trim() || email?.trim() || "U";
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/login?callbackUrl=/profile");
  }

  await connectDB();

  const normalizedEmail = session.user.email.toLowerCase().trim();
  const dbUser = (await User.findOne({ email: normalizedEmail })
    .select("name email image isAdmin createdAt updatedAt")
    .lean()) as DbUserRecord | null;

  const displayName = dbUser?.name ?? session.user.name ?? "Customer Account";
  const displayEmail = dbUser?.email ?? session.user.email;
  const displayImage = dbUser?.image ?? session.user.image ?? undefined;
  const isAdmin = Boolean(dbUser?.isAdmin ?? session.user.isAdmin);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-14 w-14">
            <AvatarImage src={displayImage} alt={displayName} />
            <AvatarFallback>
              {getInitials(displayName, displayEmail)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight">
                {displayName}
              </h1>
              <Badge variant={isAdmin ? "default" : "secondary"}>
                {isAdmin ? "Admin" : "Customer"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{displayEmail}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>
              Persisted account record synced from Google sign-in.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b pb-2">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium">{displayName}</span>
            </div>
            <div className="flex justify-between gap-4 border-b pb-2">
              <span className="text-muted-foreground">Email</span>
              <span>{displayEmail}</span>
            </div>
            <div className="flex justify-between gap-4 border-b pb-2">
              <span className="text-muted-foreground">Role</span>
              <span>{isAdmin ? "Administrator" : "Standard User"}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Member Since</span>
              <span>
                {dbUser?.createdAt
                  ? new Date(dbUser.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : "N/A"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
