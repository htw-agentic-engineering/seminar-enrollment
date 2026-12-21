// Routen bleiben dünn (ADR-001): Die Darstellung liegt in src/presentation/.
import { HomePage } from '../presentation/home-page.tsx'

export default function Page() {
  return <HomePage />
}
