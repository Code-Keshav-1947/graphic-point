import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";

interface LoginPageProps {
  searchParams: Promise<{
    callbackUrl?: string;
    error?: string;
  }>;
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  OAuthAccountNotLinked:
    "This email is already associated with another sign-in method.",
  Configuration: "There is a server configuration issue with sign-in.",
  AccessDenied: "Access was denied during sign-in.",
};

function sanitizeCallbackUrl(rawUrl?: string): string {
  if (!rawUrl || !rawUrl.startsWith("/") || rawUrl.startsWith("//")) {
    return "/";
  }
  return rawUrl;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await auth();
  const params = await searchParams;
  const safeCallbackUrl = sanitizeCallbackUrl(params.callbackUrl);

  if (session?.user) {
    redirect(safeCallbackUrl);
  }

  const errorMessage = params.error
    ? (AUTH_ERROR_MESSAGES[params.error] ??
      "Unable to sign in. Please try again.")
    : null;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-gray-900">Sign In</h1>
        <p className="mt-2 text-sm text-gray-600">
          Sign in with your Google account to manage your orders and profile.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        <div className="mt-6">
          <GoogleSignInButton callbackUrl={safeCallbackUrl} />
        </div>
      </div>
    </main>
  );
}
