import Link from "next/link";

const ACTIONS = [
  { label: "Add Recipe", href: "/user/add-recipe", primary: true },
  { label: "Membership", href: "/user/membership" },
  { label: "Update Recipe", href: "/user/update-recipe" },
  { label: "Change Password", href: "/user/change-password" },
];

const ProfileInfo = () => (
  <div className="flex flex-wrap gap-2 px-4 py-3 border-b border-default-200">
    {ACTIONS.map((a) => (
      <Link
        key={a.href}
        href={a.href}
        className={
          a.primary
            ? "rounded-full bg-sky-500 hover:bg-sky-600 text-white font-bold px-4 py-1.5 text-sm transition active:scale-95"
            : "rounded-full border border-default-300 px-4 py-1.5 text-sm font-semibold hover:bg-default-100 transition"
        }
      >
        {a.label}
      </Link>
    ))}
  </div>
);

export default ProfileInfo;
