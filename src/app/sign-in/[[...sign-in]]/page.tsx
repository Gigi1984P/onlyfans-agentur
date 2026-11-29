import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">OnlyFans Agentur</h1>
          <p className="text-gray-400">Melde dich an, um fortzufahren</p>
        </div>
        <SignIn routing="hash" />
      </div>
    </div>
  );
}
