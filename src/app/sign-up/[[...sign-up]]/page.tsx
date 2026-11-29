import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">OnlyFans Agentur</h1>
          <p className="text-gray-400">Erstelle dein Konto und starte die 14-tägige Testphase</p>
        </div>
        <SignUp routing="hash" />
      </div>
    </div>
  );
}
