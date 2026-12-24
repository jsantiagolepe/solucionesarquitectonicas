import { APP } from "@/data/app";
import { asociacionAndroid, responder } from "@/lib/app-enlaces";

export const dynamic = "force-static";
export const GET = () => responder(asociacionAndroid(APP));
