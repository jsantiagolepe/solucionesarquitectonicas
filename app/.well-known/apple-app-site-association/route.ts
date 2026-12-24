import { APP } from "@/data/app";
import { asociacionApple, responder } from "@/lib/app-enlaces";

export const dynamic = "force-static";
export const GET = () => responder(asociacionApple(APP));
