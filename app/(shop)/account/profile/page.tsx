import { AccountTitle } from "@/components/account/account-title";
import { PasswordForm, ProfileForm } from "@/components/account/profile-forms";
import { requireCustomer } from "@/lib/account/session";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Your details", "/account/profile");

export default async function ProfilePage() {
  const customer = await requireCustomer();

  return (
    <>
      <AccountTitle title="Profile" />
      <div className="grid items-start gap-x-8 gap-y-12 lg:grid-cols-2 xl:gap-x-16">
        <ProfileForm key={`${customer.name}|${customer.email}`} customer={customer} />
        <PasswordForm />
      </div>
    </>
  );
}
