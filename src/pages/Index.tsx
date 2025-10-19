import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { PDFUpload } from "../components/PDFUpload";
import NotFound from "./NotFound";
import { motion } from "framer-motion";
import { supabase } from "../integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import {
  Sparkles,
  LogOut,
  FileText,
  Brain,
  Zap,
  Github,
  Linkedin,
  Mail,
} from "lucide-react";
import heroImage from "../assets/hero-bg.jpg";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data, error } = await supabase.auth.getUser();
    if (data?.user) {
      setUser(data.user);
      loadDocuments(data.user.id);
    } else if (error) {
      console.error("Auth error:", error);
    }
  };

  const loadDocuments = async (userId: string) => {
    try {
      const response = await fetch(`${API_BASE}/documents/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok) {
        console.error("Error loading documents:", result.error || result);
        return;
      }

      setDocuments(result.documents || []);
    } catch (err) {
      console.error("Failed to load documents:", err);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setDocuments([]);
  };


  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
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

          <div className="text-center max-w-4xl mx-auto mb-16">
            <motion.h2
              className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              Transform Your Documents Into Interactive Questions
            </motion.h2>

            <motion.p
              className="text-xl text-muted-foreground mb-8"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              Upload any PDF and let AI generate custom questions instantly. Perfect for teachers, students, and content creators.
            </motion.p>

            {!user && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
              >
                  <Button
                    size="lg"
                    onClick={() => navigate("/free-access")}
                    className="bg-gradient-primary hover:opacity-90 text-lg px-8"
                  >
                  <Sparkles className="mr-2 h-5 w-5" />
                  Start Free Now
                </Button>
              </motion.div>
            )}
          </div>

         {/* Features Section */}
          <motion.div
            className="grid md:grid-cols-3 gap-6 mb-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ staggerChildren: 0.2 }}
          >
            {/* Upload PDFs */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.95 },
                visible: { opacity: 1, y: 0, scale: 1 },
              }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <Card className="p-6 text-center shadow-card hover:shadow-primary transition-all">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-primary mb-4">
                  <FileText className="h-8 w-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-2">Upload PDFs</h3>
                <p className="text-muted-foreground">
                  Simply drag and drop your PDF documents to get started
                </p>
              </Card>
            </motion.div>

            {/* AI Analysis */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.95 },
                visible: { opacity: 1, y: 0, scale: 1 },
              }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <Card className="p-6 text-center shadow-card hover:shadow-primary transition-all">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-primary mb-4">
                  <Brain className="h-8 w-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-2">AI Analysis</h3>
                <p className="text-muted-foreground">
                  Advanced AI analyzes content and generates smart questions
                </p>
              </Card>
            </motion.div>

            {/* Instant Results */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.95 },
                visible: { opacity: 1, y: 0, scale: 1 },
              }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <Card className="p-6 text-center shadow-card hover:shadow-primary transition-all">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-primary mb-4">
                  <Brain className="h-8 w-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-2">Instant Results</h3>
                <p className="text-muted-foreground">
                  Instantly generate and customize questions for exams or quizzes.
                </p>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Upload Section */}
      {user && (
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-3xl font-bold text-center mb-8">
              Upload Your Document
            </h3>
            <PDFUpload />

            {documents.length > 0 && (
              <div className="mt-12">
                <h4 className="text-2xl font-bold mb-6">Recent Documents</h4>
                <div className="space-y-4">
                  {documents.map((doc) => (
                    <Card
                      key={doc.id}
                      className="p-4 cursor-pointer hover:shadow-primary transition-all"
                      onClick={() => navigate(`/document/${doc.id}`)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-gradient-primary flex items-center justify-center flex-shrink-0">
                          <FileText className="h-6 w-6 text-primary-foreground" />
                        </div>
                        <div className="flex-1">
                          <h5 className="font-semibold">{doc.title}</h5>
                          <p className="text-sm text-muted-foreground">
                            {new Date(doc.upload_date).toLocaleDateString()}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/document/${doc.id}`);
                          }}
                        >
                          View
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
        <footer className="border-t border-gray-200/20 mt-auto">
          <div className="container mx-auto px-4 py-8 text-center md:text-left md:flex md:items-center md:justify-between">
            <div className="flex flex-col items-center md:items-start space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-500" />
                <span className="font-semibold text-lg">AI Question Maker</span>
              </div>
              <p className="text-sm text-muted-foreground">
                © {new Date().getFullYear()} AQM. All rights reserved.
              </p>
            </div>

            <div className="flex items-center justify-center gap-6 mt-4 md:mt-0">
              <a
                href="{<NotFound/>}"
                className="text-muted-foreground hover:text-blue-500 transition-colors"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="{<NotFound/>}"
                className="text-muted-foreground hover:text-blue-500 transition-colors"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="mailto:devmarcel30@gmail.com"
                className="text-muted-foreground hover:text-blue-500 transition-colors"
              >
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>
        </footer>
    </div>
  );
};

export default Index;
