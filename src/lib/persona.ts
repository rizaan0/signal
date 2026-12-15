import { z } from "zod";

export const personaSchema = z.object({
  greeting: z.enum(["Hi", "Hello", "Hey", "direct"]),
  length: z.enum(["short", "medium", "long"]),
});

export type Persona = z.infer<typeof personaSchema>;

export function estimatePersona(previews: string[]): Persona | null {
  const examples = previews.map((text) => text.trim()).filter((text) => text.length >= 20);
  if (examples.length < 2) return null;

  const openings = examples.map((text) => text.match(/^(hi|hello|hey)\b/i)?.[1].toLowerCase());
  const greeting = (["Hi", "Hello", "Hey"] as const).find(
    (word) => openings.filter((start) => start === word.toLowerCase()).length > examples.length / 2,
  );
  const lengths = examples.flatMap((text) => text.split(/[.!?]+/))
    .map((sentence) => sentence.trim().split(/\s+/).length)
    .filter((count) => count >= 3)
    .sort((a, b) => a - b);
  if (lengths.length < 2) return null;
  const median = lengths[Math.floor(lengths.length / 2)];
  return {
    greeting: greeting ?? "direct",
    length: median < 10 ? "short" : median > 20 ? "long" : "medium",
  };
}
