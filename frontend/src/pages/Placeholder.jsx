import Card from "../components/Card";

export default function Placeholder({ title }) {
  return (
    <Card>
      <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-2 text-muted">This page is coming in the next step.</p>
    </Card>
  );
}