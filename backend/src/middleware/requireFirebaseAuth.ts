import type { RequestHandler } from "express";
import { getFirebaseAdminAuth } from "../firebase/admin.js";

export const requireFirebaseAuth: RequestHandler = async (
  request,
  response,
  next,
) => {
  const authorization = request.header("Authorization");

  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";

  if (!token) {
    response.status(401).json({
      error: "A valid sign-in token is required.",
    });
    return;
  }

  try {
    const user = await getFirebaseAdminAuth().verifyIdToken(token);

    response.locals.firebaseUser = {
      uid: user.uid,
      email: user.email ?? null,
      displayName: user.name ?? null,
    };

    next();
  } catch {
    response.status(401).json({
      error: "The sign-in token is invalid or expired.",
    });
  }
};