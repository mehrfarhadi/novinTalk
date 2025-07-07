import { LoginForm } from "../_components/LoginForm";
import { SearchParamsWrapper } from "@/app/_components/SearchParamsWrapper";

export default function LoginPage() {
  return (
    <SearchParamsWrapper>
      <LoginForm />
    </SearchParamsWrapper>
  );
} 