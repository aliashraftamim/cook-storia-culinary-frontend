import Image from "next/image";

import Login from "@/src/components/Shared/Login/LoginUser";
import { SAVORIA_LOGO } from "@/src/assets/savoriaLogo";

const LoginPage = () => (
  <main className="min-h-screen flex flex-col lg:flex-row items-center justify-center lg:justify-around px-6">
    <div className="hidden lg:flex flex-col items-start gap-6 max-w-xl">
      <div className="flex items-center gap-4">
        <Image alt="Savoria" className="w-20 h-20 rounded-[24px] shadow-lg" height={80} src={SAVORIA_LOGO} unoptimized width={80} />
        <span className="text-4xl font-extrabold tracking-tight">Savoria</span>
      </div>
      <h2 className="text-6xl font-extrabold leading-tight">
        Cook, share, savor together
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
