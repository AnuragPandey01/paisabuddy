import { Badge } from "@/components/ui/badge"

export function SandboxHeader() {
  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
      <Badge
        variant="secondary"
        className="bg-paisabuddy-lavender text-paisabuddy-primary font-medium px-4 py-2 rounded-full shadow-lg"
      >
        🧪 SANDBOX MODE
      </Badge>
    </div>
  )
}
