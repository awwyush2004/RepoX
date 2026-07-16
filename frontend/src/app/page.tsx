import { Header } from "@/components/header";
import { Chat } from "@/components/chat";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0a0a0b]">
      <Header />
      <Chat />
    </main>
  );
}