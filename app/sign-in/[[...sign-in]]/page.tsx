import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - var(--nav-height))", alignItems: "center", justifyContent: "center" }}>
      <SignIn />
    </div>
  );
}
