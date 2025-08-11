import { firestore } from "@/server/db/firebase";
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "../trpc";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { nanoid } from "nanoid";

const pasteSchema = z.object({
    id: z.string().min(1, "id is required."),
	content: z.string().min(1, "content cannot be empty."),
	deleteToken: z.string().min(1, "deleteToken is required."),
	createdAt: z.date(),
	expiresAt: z.date().optional(),
});

type Paste = z.infer<typeof pasteSchema>;

export const pasteRouter = createTRPCRouter({
	create: publicProcedure
		.input(
			z.object({
				content: z.string().min(1, "content cannot be empty."),
				expiresAfter: z.number().positive().optional(),
			}),
		)
		.mutation(async ({ input }) => {
            const deleteToken = nanoid();
            const createdAt = serverTimestamp();
            const expiresAt = input.expiresAfter && new Date(Date.now() + input.expiresAfter)
            
            const data = {
                content: input.content,
                deleteToken,
                createdAt,
				expiresAt,
            };

            const paste = await addDoc(collection(firestore, "pastes"), data);
        }),
});
