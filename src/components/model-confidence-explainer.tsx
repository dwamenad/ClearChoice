import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function ModelConfidenceExplainer({
  score,
  bullets,
}: {
  score: number
  bullets: string[]
}) {
  return (
    <Card className="border-none bg-card/70">
      <CardHeader>
        <div className="text-xs tracking-[0.18em] uppercase text-muted-foreground">Why this number</div>
        <CardTitle className="text-xl italic text-foreground md:text-2xl">
          Model confidence is {score}
        </CardTitle>
        <CardDescription>
          Confidence blends how complete your model is, how recently each section was touched, and how fresh your
          life updates are. It is not judgment—just coverage and recency.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="list-inside list-disc space-y-2 text-sm leading-7 text-muted-foreground marker:text-primary">
          {bullets.map((line) => (
            <li key={line} className="pl-1">
              {line}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
