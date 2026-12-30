import { revalidatePath } from "next/cache";

// Public pages are cached (see `revalidate` in app/(public)). Call this after
// changing a lottery so visitors see it straight away.
export function revalidatePublicPages(lotteryId: string) {
  revalidatePath("/");
  revalidatePath(`/lottery/${lotteryId}`);
}
