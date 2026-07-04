"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GoogleAuthProvider, signInWithPopup, updateProfile, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Shirt, Mail, CheckCircle2, AlertCircle } from "lucide-react";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "sent" | "authenticating" | "error" | "success">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      const hostname = window.location.hostname;
      const port = window.location.port ? `:${window.location.port}` : '';
      const protocol = window.location.protocol;
      
      if (!hostname.startsWith('app.')) {
        window.location.href = `${protocol}//app.${hostname}${port}/dashboard`;
      } else {
        router.push('/dashboard');
      }
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    // Check if user is returning from magic link
    const handleEmailLinkSignIn = async () => {
      if (isSignInWithEmailLink(auth, window.location.href)) {
        setStatus("authenticating");
        let savedEmail = window.localStorage.getItem("emailForSignIn");
        const savedName = window.localStorage.getItem("nameForSignIn");
        
        if (!savedEmail) {
          // If we don't have it, prompt the user for it
          savedEmail = window.prompt("Please provide your email for confirmation");
        }
        
        if (savedEmail) {
          try {
            const result = await signInWithEmailLink(auth, savedEmail, window.location.href);
            window.localStorage.removeItem("emailForSignIn");
            window.localStorage.removeItem("nameForSignIn");
            
            // Update profile with name if available
            if (savedName && result.user) {
              await updateProfile(result.user, { displayName: savedName });
            }
            
            setStatus("success");
            setTimeout(() => {
              router.push("/dashboard");
            }, 1500);
          } catch (error: any) {
            console.error("Error signing in with email link", error);
            setErrorMessage(error.message || "Failed to sign in. The link might be expired.");
            setStatus("error");
          }
        } else {
          setStatus("error");
          setErrorMessage("Email is required to complete sign in.");
        }
      }
    };

    handleEmailLinkSignIn();
  }, [router]);

  const handleMagicLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name) {
      setErrorMessage("Please enter both your name and email.");
      setStatus("error");
      return;
    }
    
    setLoading(true);
    setStatus("idle");
    setErrorMessage("");

    const actionCodeSettings = {
      url: window.location.origin + "/login",
      handleCodeInApp: true,
    };

    try {
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      window.localStorage.setItem("emailForSignIn", email);
      window.localStorage.setItem("nameForSignIn", name);
      setStatus("sent");
    } catch (error: any) {
      console.error("Error sending magic link", error);
      setErrorMessage(error.message || "Failed to send login link.");
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setStatus("idle");
    setErrorMessage("");
    
    const provider = new GoogleAuthProvider();
    
    try {
      await signInWithPopup(auth, provider);
      // Google automatically pulls the profile name
      setStatus("success");
      setTimeout(() => {
        router.push("/dashboard");
      }, 1000);
    } catch (error: any) {
      console.error("Error signing in with Google", error);
      setErrorMessage(error.message || "Failed to sign in with Google.");
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  if (status === "authenticating") {
    return (
      <div className="flex flex-col flex-1 items-center justify-center p-4">
        <div className="animate-spin text-wardrobe-primary mb-4">
          <Shirt size={48} />
        </div>
        <h2 className="text-2xl font-bold text-wardrobe-primary">Authenticating...</h2>
        <p className="text-wardrobe-secondary mt-2">Completing your sign in</p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="flex flex-col flex-1 items-center justify-center p-4">
        <div className="text-green-600 mb-4">
          <CheckCircle2 size={64} />
        </div>
        <h2 className="text-2xl font-bold text-wardrobe-primary">Successfully signed in!</h2>
        <p className="text-wardrobe-secondary mt-2">Redirecting you to the app...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-md bg-wardrobe-surface shadow-2xl p-8 space-y-8 relative overflow-hidden">
        
        <div className="text-center space-y-2 relative z-10">
          <div className="w-16 h-16 bg-wardrobe-primary flex items-center justify-center text-white mx-auto mb-6">
            <Shirt size={32} />
          </div>
          <h1 className="text-3xl font-bold text-wardrobe-primary">Create an account</h1>
          {status !== "sent" && (
            <p className="text-wardrobe-secondary">Enter your details to sign up</p>
          )}
        </div>

        {status === "error" && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 flex items-start space-x-3">
            <AlertCircle className="text-red-500 mt-0.5" size={20} />
            <p className="text-red-800 text-sm">{errorMessage}</p>
          </div>
        )}

        {status === "sent" ? (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 flex items-start space-x-3">
            <Mail className="text-green-600 mt-0.5" size={20} />
            <p className="text-green-800 text-sm">
              Check your email for the magic link to sign in! You can close this window.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <form onSubmit={handleMagicLinkSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-wardrobe-primary">
                  Your Name
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-12 px-4 border-2 border-wardrobe-muted/20 bg-wardrobe-bg focus:border-wardrobe-primary focus:outline-none transition-colors"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-wardrobe-primary">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="jane@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 px-4 border-2 border-wardrobe-muted/20 bg-wardrobe-bg focus:border-wardrobe-primary focus:outline-none transition-colors"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-wardrobe-primary text-white font-semibold tracking-wider uppercase text-sm hover:bg-wardrobe-primary-hover transition-colors disabled:opacity-50"
              >
                {loading ? "Sending..." : "Send Magic Link"}
              </button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-wardrobe-muted/20"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-wardrobe-surface text-wardrobe-muted">Or continue with</span>
              </div>
            </div>

            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              type="button"
              className="w-full h-12 border-2 border-wardrobe-muted/20 bg-white text-wardrobe-primary font-semibold text-sm hover:bg-wardrobe-bg transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
                <path d="M1 1h22v22H1z" fill="none" />
              </svg>
              <span>Google</span>
            </button>
            <div className="text-center text-sm text-wardrobe-secondary mt-6">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-wardrobe-primary hover:underline">
                Log in
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
