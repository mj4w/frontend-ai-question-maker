import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { QuestionTypeModal } from "../components/QuestionTypeModal";
import { useToast } from "../hooks/use-toast";
import { supabase } from "../integrations/supabase/client";
import { FileText, Sparkles, ArrowLeft } from "lucide-react";

export default function DocumentView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [document, setDocument] = useState<any>(null);
  const [pdfUrl, setPdfUrl] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDocument();
  }, [id]);

  const loadDocument = async () => {
    try {
      const { data: doc, error } = await supabase
        .from("documents")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;

      setDocument(doc);

      // Get PDF URL
      const { data: urlData } = await supabase.storage
        .from("documents")
        .createSignedUrl(doc.file_path, 3600);

      if (urlData?.signedUrl) {
        setPdfUrl(urlData.signedUrl);
      }
    } catch (error: any) {
      console.error("Error loading document:", error);
      toast({
        title: "Error",
        description: "Failed to load document",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = async (questionType: string, numQuestions: number) => {
    setIsGenerating(true);

    try {
      // For demo purposes, we'll extract text from the PDF title
      // In production, you'd want to use a PDF parsing library
      const documentText = `Document: ${document.title}. This is a sample document for generating questions.`;

      const { data, error } = await supabase.functions.invoke(
        "generate-questions",
        {
          body: {
            documentText,
            questionType,
            numQuestions,
          },
        }
      );

      if (error) throw error;

      if (!data.questions) {
        throw new Error("No questions were generated");
      }

      // Save questions to database
      const questionsToInsert = data.questions.map((q: any) => ({
        document_id: id,
        question_type: questionType,
        question_text: q.question,
        options: q.options ? JSON.stringify(q.options) : null,
        correct_answer: q.correctAnswer,
      }));

      const { error: insertError } = await supabase
        .from("questions")
        .insert(questionsToInsert);

      if (insertError) throw insertError;

      toast({
        title: "Success!",
        description: `Generated ${data.questions.length} questions`,
      });

      setIsModalOpen(false);
      navigate(`/questions/${id}`);
    } catch (error: any) {
      console.error("Error generating questions:", error);
      toast({
        title: "Generation failed",
        description: error.message || "Failed to generate questions",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <div className="text-center">
          <FileText className="h-16 w-16 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-lg text-muted-foreground">Loading document...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="outline"
          onClick={() => navigate("/")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="p-6 shadow-card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold mb-2">{document?.title}</h1>
                <p className="text-sm text-muted-foreground">
                  Uploaded on{" "}
                  {new Date(document?.upload_date).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-muted rounded-lg p-4">
                <h3 className="font-semibold mb-2">Document Preview</h3>
                {pdfUrl ? (
                  <iframe
                    src={pdfUrl}
                    className="w-full h-[500px] rounded-lg"
                    title="PDF Preview"
                  />
                ) : (
                  <div className="flex items-center justify-center h-[500px] bg-background rounded-lg">
                    <p className="text-muted-foreground">
                      Preview not available
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="p-6 shadow-card">
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-primary mb-4">
                  <Sparkles className="h-10 w-10 text-primary-foreground" />
                </div>
                <h2 className="text-2xl font-bold">Generate Questions</h2>
                <p className="text-muted-foreground">
                  Use AI to automatically create custom questions from your
                  document. Choose from multiple question types to suit your
                  needs.
                </p>
                <Button
                  size="lg"
                  onClick={() => setIsModalOpen(true)}
                  className="bg-gradient-primary hover:opacity-90 w-full"
                >
                  <Sparkles className="mr-2 h-5 w-5" />
                  Start Generating
                </Button>
              </div>
            </Card>

            <Card className="p-6 shadow-card">
              <h3 className="font-semibold mb-3">How it works</h3>
              <ol className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                    1
                  </span>
                  <span>Click "Start Generating" to open the question type selector</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                    2
                  </span>
                  <span>Choose your preferred question type and quantity</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                    3
                  </span>
                  <span>Our AI analyzes your document and creates tailored questions</span>
                </li>
              </ol>
            </Card>
          </div>
        </div>
      </div>

      <QuestionTypeModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
      />
    </div>
  );
}
