import Image from "next/image";

import Login from "@/src/components/Shared/Login/LoginUser";

const LoginPage = () => (
  <main className="min-h-screen flex flex-col lg:flex-row items-center justify-center lg:justify-around px-6">
    <div className="hidden lg:flex flex-col items-start gap-6 max-w-xl">
      <Image alt="Forkful" className="w-24 h-24 rounded-[28px]" height={96} src="/logo.svg" width={96} />
      <h2 className="text-6xl font-extrabold leading-tight">
        Every bite tells a story
      </h2>
      <p className="text-xl text-default-500">
        Share your plate, follow home chefs, and discover recipes from food
        lovers everywhere.
      </p>
    </div>
    <div className="w-full max-w-[420px]">
      <Login />
    </div>
  </main>
);

export default LoginPage;
