import "next-auth";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            balance: number;
            name?: string | null;
            email?: string | null;
        }
    }

    interface User {
        id: string;
        balance: number;
    }
}
