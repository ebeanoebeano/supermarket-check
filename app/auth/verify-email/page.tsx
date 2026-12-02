"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CircleCheck as CheckCircle, CircleAlert as AlertCircle, Loader as Loader2 } from "lucide-react";
import Link from "next/link";
import Navbar from "@/app/components/Homepage/Navbar";
import useScrollToTop from "@/app/hooks/useScrollToTop";

function VerifyEmailContent() {
  useScrollToTop();
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("No verification token provided.");
      return;
    }

    const verify = async () => {
      try {
        const res = await fetch(`/api/auth/verify-email?token=${token}`, {
          method: "GET",
        });

        const data = await res.json();

        if (!res.ok) {
          setStatus("error");
          setMessage(data.error || "Verification failed.");
          return;
        }

        setStatus("success");
        setMessage("Your email has been verified successfully!");
        setTimeout(() => {
          router.push("/auth/login?verified=true");
        }, 3000);
      } catch (err: any) {
        setStatus("error");
        setMessage(err.message || "An unexpected error occurred.");
      }
    };

    verify();
  }, [token, router]);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-gray-100 via-gray-100 to-primaryLight/10 dark:from-dark dark:via-dark-surface dark:to-primaryDark/5 flex items-center justify-center px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="bg-white/80 dark:bg-dark-elevated/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 p-8 text-center">
            {status === "loading" && (
              <>
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Verifying your email...
                </h1>
                <p className="text-gray-500 dark:text-gray-400">
                  Please wait while we confirm your email address.
                </p>
              </>
            )}

            {status === "success" && (
              <>
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 mb-6">
                  <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Email Verified!
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                  {message}
                </p>
                <p className="text-sm text-gray-400 mb-6">
                  Redirecting you to login...
                </p>
                <Link
                  href="/auth/login?verified=true"
                  className="inline-block px-6 py-3 bg-primary hover:bg-primaryDark text-white font-bold rounded-xl shadow-lg transition-all"
                >
                  Go to Login
                </Link>
              </>
            )}

            {status === "error" && (
              <>
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 mb-6">
                  <AlertCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Verification Failed
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                  {message}
                </p>
                <Link
                  href="/auth/register"
                  className="inline-block px-6 py-3 bg-primary hover:bg-primaryDark text-white font-bold rounded-xl shadow-lg transition-all"
                >
                  Back to Register
                </Link>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
