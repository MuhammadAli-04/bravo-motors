import { PageHead, pageWrap } from "@/components/site/Page";
export const metadata = { title: "Privacy and cookies" };
export default function Page() {
  return (
    <div className={pageWrap}>
      <PageHead title="Privacy and cookies" intro="Placeholder. Replace with text from your solicitor or a reviewed template before going live." />
      <div className="mt-8 max-w-[65ch] space-y-5 text-paper-2">
        <h2 className="font-semibold text-paper">What we collect</h2><p>When you send an enquiry we store your name, phone, email and message so we can reply. Saved cars and compare lists are kept on your device only.</p><h2 id="cookies" className="scroll-mt-24 font-semibold text-paper">Cookies</h2><p>This site uses no advertising or tracking cookies. Your saved cars are kept in your browser storage, which you can clear at any time.</p><h2 className="font-semibold text-paper">Your rights</h2><p>[Placeholder: data controller details, retention period, how to request deletion, ICO registration number.]</p>
      </div>
    </div>
  );
}
