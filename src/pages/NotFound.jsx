import { Link } from 'react-router-dom';
import Container from '../components/Container.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <Container className="flex flex-col items-center py-32 text-center">
      <p className="font-display text-8xl font-bold text-gradient">404</p>
      <h1 className="mt-4 text-2xl font-bold">This page drifted out of the universe</h1>
      <p className="mt-2 text-muted">The link may be broken, or the page may have moved.</p>
      <Link to="/" className="mt-8 rounded-full bg-primary px-6 py-3 text-sm font-semibold transition hover:bg-primary-bright hover:glow">Back home</Link>
    </Container>
  );
}
