import "next-auth";

declare module "next-auth" {
  interface User {
    username: string;
    name?: string;
    email?: string;
    createdAt?: string;
  }

  interface Session {
    user: User;
  }
} 