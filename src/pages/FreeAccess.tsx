import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { PDFUpload } from "@/components/PDFUpload";
import heroImage from "@/assets/hero-bg.jpg";
import { Navbar } from "@/components/Navbar";

export default function FreeAccess() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data, error } = await supabase.auth.getUser();
    if (data?.user) {
      setUser(data.user);
    } else if (error) {
      console.error("Auth error:", error);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-gradient-hero relative">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `url(${heroImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <div className="relative container mx-auto px-4 py-16">
        <Navbar user={user} handleSignOut={handleSignOut} />

        <div className="max-w-3xl mx-auto mt-12">
          <h3 className="text-3xl font-bold text-center mb-8">
            Upload Your Document (Free Trial)
          </h3>

          <PDFUpload />

          <p className="text-sm text-center text-muted-foreground mt-6">
            You’re using the free trial — no account required.
          </p>
        </div>
      </div>
    </div>
  );
}
