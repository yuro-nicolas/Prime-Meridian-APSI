import { Button } from "../components/ui/Button";
import "./NotFound.css";

export function NotFound() {
  return (
    <section className="section--spaced">
      <div className="shell not-found">
        <h1 className="heading-xl">Page not found</h1>
        <p className="lede not-found__text">The page you're looking for doesn't exist.</p>
        <div className="not-found__actions">
          <Button to="/listings">View listings</Button>
          <Button to="/" variant="ghost">Back home</Button>
        </div>
      </div>
    </section>
  );
}
