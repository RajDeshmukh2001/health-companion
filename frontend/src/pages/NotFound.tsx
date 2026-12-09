import { Link } from "react-router";

const NotFound = () => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-4xl font-bold">404</h1>

      <p className="text-muted-foreground">The requested page could not be found.</p>

      <Link to="/" className="text-primary underline">
        Return to home
      </Link>
    </main>
  );
};

export default NotFound;
