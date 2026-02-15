"use client";

import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { presetPrompts } from "@/lib/prompts";
import { Send } from "lucide-react";

interface PromptBarProps {
  onSubmit: (prompt: string) => void;
  disabled?: boolean;
}

export function PromptBar({ onSubmit, disabled }: PromptBarProps) {
  const [value, setValue] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (value.trim()) {
      onSubmit(value.trim());
    }
  }

  function handlePreset(prompt: string) {
    setValue(prompt);
    onSubmit(prompt);
  }

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Describe the UI you want to generate..."
          className="flex-1 bg-card border-border"
          disabled={disabled}
        />
        <Button type="submit" disabled={disabled || !value.trim()} size="icon">
          <Send className="h-4 w-4" />
        </Button>
      </form>
      <div className="flex flex-wrap gap-2">
        {presetPrompts.map((preset) => (
          <Button
            key={preset.label}
            variant="outline"
            size="sm"
            className="text-xs"
            onClick={() => handlePreset(preset.prompt)}
            disabled={disabled}
          >
            {preset.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
