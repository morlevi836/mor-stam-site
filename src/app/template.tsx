/** Every page fades in softly when you navigate to it */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-[page-in_0.5s_ease_both]">{children}</div>;
}
