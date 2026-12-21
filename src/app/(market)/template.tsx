export default function MarketTemplate({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // A template remounts on navigation, so this entrance animation runs each time.
  return <div className="page-enter">{children}</div>;
}
