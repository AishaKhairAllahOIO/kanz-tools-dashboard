interface PlaceholderPageProps {
  title: string;
}

export default function PlaceholderPage({ title }: PlaceholderPageProps) {
  return <h1 className="text-2xl font-bold text-text-primary">{title}</h1>;
}
