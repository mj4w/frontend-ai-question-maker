import { Sparkles, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface NavbarProps {
  user?: { id: string; name?: string; email?: string } | null;
  handleSignOut?: () => void;
}

export const Navbar = ({ user, handleSignOut }: NavbarProps) => {
  const navigate = useNavigate();

  return (
    <div className="flex justify-between items-center mb-16">
      {/* Logo + Title */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center">
          <div
            onClick={() => navigate("/")}
            className="cursor-pointer inline-flex items-center justify-center"
            title="Go back to Home"
          >
            <Sparkles className="h-6 w-6 text-primary-foreground hover:scale-110 transition-transform" />
          </div>
        </div>
        <h1
          onClick={() => navigate("/")}
          className="text-2xl font-bold cursor-pointer hover:text-primary transition-colors"
        >
          AI Question Maker
        </h1>
      </div>

      {/* Auth Buttons */}
      {user ? (
        <Button
          variant="outline"
          onClick={handleSignOut}
          className="gap-2"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      ) : (
        <Button
          onClick={() => navigate("/auth")}
          className="bg-gradient-primary hover:opacity-90"
        >
          Get Started
        </Button>
      )}
    </div>
  );
};