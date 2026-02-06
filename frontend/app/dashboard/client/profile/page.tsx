import { Metadata } from "next";
import { getUserServerSide } from "@/lib/server-api";
import ClientProfileForm from "./profile-form";
import { redirect } from "next/navigation";


export async function generateMetadata(): Promise<Metadata> {
  const user = await getUserServerSide();
  if (!user) return { title: "Profile" };

  return {
    title: `${user.firstName}'s Profile`,
    description: "Manage your personal information.",
  };
}


export default async function Page() {
  const user = await getUserServerSide();

  if (!user) redirect("/login");

  return <ClientProfileForm user={user} />;
}