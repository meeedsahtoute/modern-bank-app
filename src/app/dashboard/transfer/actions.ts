"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";

const transferSchema = z.object({
    email: z.string().email("Invalid email address"),
    amount: z.coerce.number().positive("Amount must be positive").min(1, "Minimum transfer is $1"),
});

export async function transferMoney(prevState: any, formData: FormData) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return { error: "Unauthorized" };
        }

        const { email: recipientEmail, amount } = transferSchema.parse({
            email: formData.get("email"),
            amount: formData.get("amount"),
        });

        if (recipientEmail === session.user.email) {
            return { error: "You cannot transfer money to yourself" };
        }

        // Prisma Transaction
        const result = await prisma.$transaction(async (tx) => {
            const sender = await tx.user.findUnique({
                where: { email: session.user?.email as string },
            });

            if (!sender || sender.balance < amount) {
                throw new Error("Insufficient funds");
            }

            const receiver = await tx.user.findUnique({
                where: { email: recipientEmail },
            });

            if (!receiver) {
                throw new Error("Recipient not found");
            }

            // Deduct from sender
            await tx.user.update({
                where: { id: sender.id },
                data: { balance: { decrement: amount } },
            });

            // Add to receiver
            await tx.user.update({
                where: { id: receiver.id },
                data: { balance: { increment: amount } },
            });

            // Create Transaction Record
            await tx.transaction.create({
                data: {
                    amount,
                    type: "TRANSFER",
                    senderId: sender.id,
                    receiverId: receiver.id,
                    status: "COMPLETED",
                },
            });

            return { success: true };
        });

        if (result.success) {
            return { success: "Transfer successful!" };
        }
    } catch (error: any) {
        if (error?.name === "ZodError" && error?.errors) {
            return { error: error.errors[0].message };
        }
        return { error: error.message || "Transfer failed" };
    }
}
