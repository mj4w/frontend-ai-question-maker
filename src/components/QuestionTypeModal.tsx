import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Button } from "./ui/button";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import {
  CheckSquare,
  FileText,
  ListChecks,
  MessageSquare,
  PenLine,
} from "lucide-react";

interface QuestionTypeModalProps {
  open: boolean;
  onClose: () => void;
  onGenerate: (type: string, numQuestions: number) => void;
  isGenerating: boolean;
}

const questionTypes = [
  {
    id: "multiple-choice",
    label: "Multiple Choice",
    description: "Questions with 4 answer options",
    icon: ListChecks,
  },
  {
    id: "identification",
    label: "Identification",
    description: "Fill-in-the-blank or short term questions",
    icon: FileText,
  },
  {
    id: "true-false",
    label: "True/False",
    description: "Statement verification questions",
    icon: CheckSquare,
  },
  {
    id: "short-answer",
    label: "Short Answer",
    description: "Questions requiring 2-3 sentence responses",
    icon: MessageSquare,
  },
  {
    id: "essay",
    label: "Essay",
    description: "In-depth analysis questions",
    icon: PenLine,
  },
];

export const QuestionTypeModal = ({
  open,
  onClose,
  onGenerate,
  isGenerating,
}: QuestionTypeModalProps) => {
  const [selectedType, setSelectedType] = useState("multiple-choice");
  const [numQuestions, setNumQuestions] = useState(5);

  const handleGenerate = () => {
    onGenerate(selectedType, numQuestions);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] bg-card">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Generate Questions
          </DialogTitle>
          <DialogDescription>
            Select the type of questions you want to generate from your document
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="num-questions" className="text-sm font-medium">
              Number of Questions
            </Label>
            <Input
              id="num-questions"
              type="number"
              min="1"
              max="20"
              value={numQuestions}
              onChange={(e) => setNumQuestions(parseInt(e.target.value) || 5)}
              className="w-32"
            />
          </div>

          <RadioGroup value={selectedType} onValueChange={setSelectedType}>
            <div className="space-y-3">
              {questionTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <div
                    key={type.id}
                    className={`flex items-start space-x-3 rounded-lg border-2 p-4 cursor-pointer transition-all ${
                      selectedType === type.id
                        ? "border-primary bg-primary/5 shadow-primary"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => setSelectedType(type.id)}
                  >
                    <RadioGroupItem value={type.id} id={type.id} />
                    <div className="flex-1 space-y-1">
                      <Label
                        htmlFor={type.id}
                        className="flex items-center gap-2 cursor-pointer font-semibold"
                      >
                        <Icon className="h-5 w-5 text-primary" />
                        {type.label}
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {type.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </RadioGroup>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={isGenerating}>
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="bg-gradient-primary hover:opacity-90"
          >
            {isGenerating ? "Generating..." : "Generate Questions"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
