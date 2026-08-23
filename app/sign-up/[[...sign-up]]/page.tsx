import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - var(--nav-height))", alignItems: "center", justifyContent: "center" }}>
      <SignUp />
    </div>
  );
}
