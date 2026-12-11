import { redirect } from "next/navigation";

// Preserve the earlier recovery URL while keeping one canonical implementation.
export default function ForgotPasswordAlias() { redirect("/recuperar-senha"); }
