import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function GoogleSignInButton({ onSuccess, onError }) {
  const { loginWithGoogle } = useAuth();
  const btnRef = useRef(null);
  const initializedRef = useRef(false);
  const [loading, setLoading] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      onError?.("VITE_GOOGLE_CLIENT_ID is not set in your .env file");
      return;
    }
    if (window.google?.accounts?.id) {
      setScriptReady(true);
      return;
    }
    if (document.getElementById("google-gsi-script")) {
      document
        .getElementById("google-gsi-script")
        .addEventListener("load", () => setScriptReady(true));
      return;
    }
    const script = document.createElement("script");
    script.id = "google-gsi-script";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptReady(true);
    script.onerror = () => onError?.("Failed to load Google Sign-In");
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!scriptReady || !btnRef.current || initializedRef.current) return;
    initializedRef.current = true;

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleCredentialResponse,
      auto_select: false,
      cancel_on_tap_outside: true,
    });

    window.google.accounts.id.renderButton(btnRef.current, {
      theme: "outline",
      size: "large",
      shape: "rectangular",
      width: 320,
      text: "signin_with",
      logo_alignment: "left",
    });
  }, [scriptReady]);

  async function handleCredentialResponse(response) {
    setLoading(true);
    try {
      const user = await loginWithGoogle(response.credential);
      onSuccess?.(user);
    } catch (err) {
      onError?.(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative w-full flex justify-center">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-lg z-10">
          <AiOutlineLoading3Quarters className="w-5 h-5 text-blue-600 animate-spin" />
        </div>
      )}
      <div ref={btnRef} />
      {!scriptReady && !loading && (
        <button
          disabled
          className="flex items-center gap-3 px-6 py-2.5 border border-gray-300 rounded-md bg-white text-gray-500 text-sm font-medium shadow-sm cursor-wait"
        >
          Loading Google Sign-In…
        </button>
      )}
    </div>
  );
}