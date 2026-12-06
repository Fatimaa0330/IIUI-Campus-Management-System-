import { Link } from "react-router-dom";

export default function NotFound() {
  return <main className="center">
    <h1>404 - Page not found</h1>
    <p>The page you are looking for does not exist.</p>
    <Link className="primary button-link" to="/">Go back home</Link>
  </main>;
}
