import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { useToast } from "../hooks/use-toast";
import { supabase } from "../integrations/supabase/client";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";

export default function Questions() {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [questions, setQuestions] = useState<any[]>([]);
  const [document, setDocument] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadQuestions();
  }, [documentId]);

  const loadQuestions = async () => {
    try {
      const [questionsRes, documentRes] = await Promise.all([
        supabase
          .from("questions")
          .select("*")
          .eq("document_id", documentId)
          .order("created_at", { ascending: true }),
        supabase.from("documents").select("*").eq("id", documentId).single(),
      ]);

      if (questionsRes.error) throw questionsRes.error;
      if (documentRes.error) throw documentRes.error;

      setQuestions(questionsRes.data || []);
      setDocument(documentRes.data);
    } catch (error: any) {
      console.error("Error loading questions:", error);
      toast({
        title: "Error",
        description: "Failed to load questions",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getQuestionTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      "multiple-choice": "Multiple Choice",
      identification: "Identification",
      "true-false": "True/False",
      "short-answer": "Short Answer",
      essay: "Essay",
    };
    return labels[type] || type;
  };

  const getQuestionTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      "multiple-choice": "bg-primary text-primary-foreground",
      identification: "bg-secondary text-secondary-foreground",
      "true-false": "bg-accent text-accent-foreground",
      "short-answer": "bg-muted text-muted-foreground",
      essay: "bg-destructive text-destructive-foreground",
    };
    return colors[type] || "bg-muted text-muted-foreground";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <p className="text-lg text-muted-foreground">Loading questions...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Button
              variant="outline"
              onClick={() => navigate(`/document/${documentId}`)}
              className="mb-4"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Document
            </Button>
            <h1 className="text-3xl font-bold">Generated Questions</h1>
            <p className="text-muted-foreground mt-2">
              {document?.title} • {questions.length} questions
            </p>
          </div>
          <Button
            onClick={() => navigate(`/document/${documentId}`)}
            className="bg-gradient-primary hover:opacity-90"
          >
            Generate More
          </Button>
        </div>

        {questions.length === 0 ? (
          <Card className="p-12 text-center shadow-card">
            <p className="text-lg text-muted-foreground mb-4">
              No questions generated yet
            </p>
            <Button
              onClick={() => navigate(`/document/${documentId}`)}
              className="bg-gradient-primary hover:opacity-90"
            >
              Generate Questions
            </Button>
          </Card>
        ) : (
          <div className="space-y-6">
            {questions.map((question, index) => (
              <Card key={question.id} className="p-6 shadow-card">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                      {index + 1}
                    </span>
                    <Badge
                      className={getQuestionTypeColor(question.question_type)}
                    >
                      {getQuestionTypeLabel(question.question_type)}
                    </Badge>
                  </div>
                </div>

                <h3 className="text-lg font-semibold mb-4">
                  {question.question_text}
                </h3>

                {question.options && (
                  <div className="space-y-2 mb-4">
                    {JSON.parse(question.options).map(
                      (option: string, optIndex: number) => (
                        <div
                          key={optIndex}
                          className={`p-3 rounded-lg border-2 transition-colors ${
                            option === question.correct_answer
                              ? "border-primary bg-primary/5"
                              : "border-border"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {option === question.correct_answer && (
                              <CheckCircle2 className="h-5 w-5 text-primary" />
                            )}
                            <span>{option}</span>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}

                <div className="bg-muted rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-sm mb-1">
                        Correct Answer:
                      </p>
                      <p className="text-sm">{question.correct_answer}</p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
