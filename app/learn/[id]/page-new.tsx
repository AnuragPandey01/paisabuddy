import LessonPageClient from './lesson-client'

// This function is required for static export with dynamic routes
export async function generateStaticParams() {
  // Return the static lesson IDs that we know exist
  return [
    { id: 'budgeting' },
    { id: 'investing' },
    { id: 'compound' }
  ]
}

export default function LessonPage() {
  return <LessonPageClient />
}